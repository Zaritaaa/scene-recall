/**
 * 内容数据校验脚本：npm run validate:content
 * 检查字段完整性、id 唯一性、跨表引用（词书→单词、场景→单元→单词）与模拟题规则。
 * 同时校验派生内容实体（WordbookWords / ScenarioWords / Phrases / Sentences / Exercises）的一致性。
 * 有任何错误时以非零退出码结束，构建流程会因此中断。
 */
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import type { z } from 'zod'
import {
  sceneSchema,
  sceneUnitSchema,
  wordbookSchema,
  wordSchema,
} from '../src/data/content/schemas'
import { CONTENT_VERSION, SCENE_CATEGORIES, contentRegistry } from '../src/data/content/registry'

const errors: string[] = []

function validateList<T>(label: string, items: readonly unknown[], schema: z.ZodType<T>): T[] {
  const valid: T[] = []
  items.forEach((item, index) => {
    const result = schema.safeParse(item)
    if (result.success) {
      valid.push(result.data)
      return
    }
    const rawId = (item as { id?: unknown } | null)?.id
    const idText = typeof rawId === 'string' ? ` (${rawId})` : ''
    for (const issue of result.error.issues) {
      const path = issue.path.length > 0 ? ` → ${issue.path.join('.')}` : ''
      errors.push(`[${label} #${index + 1}${idText}]${path}: ${issue.message}`)
    }
  })
  return valid
}

function checkDuplicates(label: string, ids: string[]): void {
  const seen = new Set<string>()
  for (const id of ids) {
    if (seen.has(id)) errors.push(`[${label}] 存在重复 id：${id}`)
    seen.add(id)
  }
}

const words = validateList('Word', contentRegistry.words, wordSchema)
const wordbooks = validateList('Wordbook', contentRegistry.wordbooks, wordbookSchema)
const scenes = validateList('Scene', contentRegistry.scenes, sceneSchema)
const units = validateList('SceneUnit', contentRegistry.sceneUnits, sceneUnitSchema)

checkDuplicates(
  'Word',
  words.map((word) => word.id),
)
checkDuplicates(
  'Wordbook',
  wordbooks.map((book) => book.id),
)
checkDuplicates(
  'Scene',
  scenes.map((scene) => scene.id),
)
checkDuplicates(
  'SceneUnit',
  units.map((unit) => unit.id),
)

const wordIds = new Set(words.map((word) => word.id))
const wordById = new Map(words.map((word) => [word.id, word]))
const sceneIds = new Set(scenes.map((scene) => scene.id))
const categoryIds = new Set(SCENE_CATEGORIES.map((category) => category.id))
const unitById = new Map(units.map((unit) => [unit.id, unit]))
const exerciseOwners = new Map<string, string>()

for (const book of wordbooks) {
  checkDuplicates(`Wordbook ${book.id}`, book.wordIds)
  for (const wordId of book.wordIds) {
    if (!wordIds.has(wordId)) {
      errors.push(`[Wordbook ${book.id}] 引用了不存在的单词：${wordId}`)
    }
  }
}

for (const word of words) {
  for (const sceneId of word.sceneIds) {
    if (!sceneIds.has(sceneId)) {
      errors.push(`[Word ${word.id}] sceneIds 引用了不存在的场景：${sceneId}`)
    }
  }
  for (const example of word.examples) {
    if (!example.sceneId) continue
    if (!sceneIds.has(example.sceneId)) {
      errors.push(`[Word ${word.id}] 例句引用了不存在的场景：${example.sceneId}`)
    } else if (!word.sceneIds.includes(example.sceneId)) {
      errors.push(`[Word ${word.id}] 例句场景 ${example.sceneId} 未列入该词的 sceneIds`)
    }
  }
  if (word.imageUrl.startsWith('/')) {
    const imagePath = resolve(process.cwd(), 'public', word.imageUrl.slice(1))
    if (!existsSync(imagePath)) {
      errors.push(`[Word ${word.id}] 图片文件不存在：${word.imageUrl}`)
    }
  }
}

for (const scene of scenes) {
  if (!categoryIds.has(scene.categoryId)) {
    errors.push(`[Scene ${scene.id}] 使用了不存在的分类：${scene.categoryId}`)
  }
  for (const unitId of scene.unitIds) {
    const unit = unitById.get(unitId)
    if (!unit) {
      errors.push(`[Scene ${scene.id}] 引用了不存在的单元：${unitId}`)
    } else if (unit.sceneId !== scene.id) {
      errors.push(`[Scene ${scene.id}] 单元 ${unitId} 的 sceneId 与之不一致`)
    }
  }
  for (const unit of units.filter((item) => item.sceneId === scene.id)) {
    if (!scene.unitIds.includes(unit.id)) {
      errors.push(`[Scene ${scene.id}] 遗漏了单元：${unit.id}`)
    }
  }
}

for (const unit of units) {
  if (!sceneIds.has(unit.sceneId)) {
    errors.push(`[SceneUnit ${unit.id}] 引用了不存在的场景：${unit.sceneId}`)
  }
  for (const entry of unit.words) {
    const word = wordById.get(entry.wordId)
    if (!word) {
      errors.push(`[SceneUnit ${unit.id}] 引用了不存在的单词：${entry.wordId}`)
    } else if (!word.sceneIds.includes(unit.sceneId)) {
      errors.push(
        `[SceneUnit ${unit.id}] 单词 ${entry.wordId} 未关联该单元所属场景 ${unit.sceneId}`,
      )
    }
  }
  const roundIds = new Set<string>()
  for (const round of unit.simulation.rounds) {
    if (roundIds.has(round.id)) {
      errors.push(`[SceneUnit ${unit.id}] 模拟回合 id 重复：${round.id}`)
    }
    roundIds.add(round.id)
    const previousOwner = exerciseOwners.get(round.id)
    if (previousOwner) {
      errors.push(
        `[Exercise] 模拟回合 id 全局重复：${round.id}（${previousOwner} 与 ${unit.id}）；派生模拟题要求全局唯一 id`,
      )
    } else {
      exerciseOwners.set(round.id, unit.id)
    }
    for (const wordId of round.relatedWordIds ?? []) {
      if (!wordIds.has(wordId)) {
        errors.push(`[SceneUnit ${unit.id} / Round ${round.id}] 引用了不存在的关联单词：${wordId}`)
      }
    }
    const question = round.question
    if (question.kind === 'choice') {
      if (!question.options || question.options.length < 2) {
        errors.push(`[SceneUnit ${unit.id} / Round ${round.id}] 选择题至少需要 2 个选项`)
      } else if (!question.options.includes(question.answer)) {
        errors.push(
          `[SceneUnit ${unit.id} / Round ${round.id}] 选择题答案不在选项中：${question.answer}`,
        )
      }
    } else if (question.answer.trim().length === 0) {
      errors.push(`[SceneUnit ${unit.id} / Round ${round.id}] 填空题答案不能为空`)
    }
  }
}

const wordbookWordCount = wordbooks.reduce((sum, book) => sum + book.wordIds.length, 0)
const scenarioWordCount = words.reduce(
  (sum, word) => sum + word.sceneIds.filter((sceneId) => sceneIds.has(sceneId)).length,
  0,
)
const phraseCount = units.reduce((sum, unit) => sum + unit.phrases.length, 0)
const sentenceCount = units.reduce((sum, unit) => sum + unit.sentences.length, 0)
const exerciseCount = units.reduce((sum, unit) => sum + unit.simulation.rounds.length, 0)

console.log('SceneRecall 内容校验')
console.log(`- 内容版本：${CONTENT_VERSION}`)
console.log(`- 词书：${wordbooks.length}`)
console.log(`- 单词：${words.length}`)
console.log(`- 场景：${scenes.length}`)
console.log(`- 单元：${units.length}`)
console.log(
  `- 派生实体：WordbookWords ${wordbookWordCount} / ScenarioWords ${scenarioWordCount} / Phrases ${phraseCount} / Sentences ${sentenceCount} / Exercises ${exerciseCount}`,
)

if (errors.length > 0) {
  console.error(`\n✘ 发现 ${errors.length} 个问题：`)
  for (const error of errors) {
    console.error(`  - ${error}`)
  }
  process.exitCode = 1
} else {
  console.log('\n✔ 校验通过')
}
