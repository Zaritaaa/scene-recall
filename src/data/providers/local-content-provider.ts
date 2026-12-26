import type { ContentRepository } from '@/data/contracts'
import {
  contentRegistry,
  findScene,
  findUnit,
  findWord,
  findWordbook,
  SCENE_CATEGORIES,
} from '@/data/content/registry'
import type {
  Exercise,
  Phrase,
  ScenarioWord,
  Scene,
  SceneCategoryId,
  SceneUnit,
  Sentence,
  Word,
  WordbookWord,
} from '@/types/content'

const allWords: readonly Word[] = [...contentRegistry.words]
const allWordbooks = [...contentRegistry.wordbooks]
const sortedScenes = [...contentRegistry.scenes].sort((a, b) => a.order - b.order)
const availableScenes = sortedScenes.filter((scene) => scene.status === 'available')

function getSceneUnitSync(sceneId: string, unitId: string): SceneUnit | undefined {
  const scene = findScene(sceneId)
  if (!scene || !scene.unitIds.includes(unitId)) return undefined
  const unit = findUnit(unitId)
  if (!unit || unit.sceneId !== sceneId) return undefined
  return unit
}

function getSceneUnitsSync(sceneId: string): SceneUnit[] {
  const scene = findScene(sceneId)
  if (!scene) return []
  return scene.unitIds
    .map((unitId) => findUnit(unitId))
    .filter((unit): unit is SceneUnit => unit !== undefined && unit.sceneId === sceneId)
}

/** 全部单元，按场景顺序与场景内单元顺序排列，保证派生实体 id 与顺序稳定 */
const orderedUnits: readonly SceneUnit[] = sortedScenes.flatMap((scene) =>
  getSceneUnitsSync(scene.id),
)

const allWordbookWords: readonly WordbookWord[] = contentRegistry.wordbooks.flatMap((book) =>
  book.wordIds.map((wordId, index) => ({
    wordbookId: book.id,
    wordId,
    order: index + 1,
  })),
)

/** 场景-单词关联：同一单词的 sceneIds 可包含多个场景，因此会生成多条场景关联 */
const allScenarioWords: readonly ScenarioWord[] = sortedScenes.flatMap((scene) =>
  allWords
    .filter((word) => word.sceneIds.includes(scene.id))
    .map((word) => ({ sceneId: scene.id, wordId: word.id })),
)

const allPhrases: readonly Phrase[] = orderedUnits.flatMap((unit) =>
  unit.phrases.map((phrase, index) => ({
    ...phrase,
    id: `${unit.id}:phrase-${index + 1}`,
    sceneId: unit.sceneId,
    unitId: unit.id,
    order: index + 1,
  })),
)

const allSentences: readonly Sentence[] = orderedUnits.flatMap((unit) =>
  unit.sentences.map((sentence, index) => ({
    ...sentence,
    id: `${unit.id}:sentence-${index + 1}`,
    sceneId: unit.sceneId,
    unitId: unit.id,
    order: index + 1,
  })),
)

const allExercises: readonly Exercise[] = orderedUnits.flatMap((unit) =>
  unit.simulation.rounds.map((round, index) => ({
    ...round,
    sceneId: unit.sceneId,
    unitId: unit.id,
    order: index + 1,
  })),
)

function listByUnit<T extends { sceneId: string; unitId: string }>(
  items: readonly T[],
  sceneId: string,
  unitId: string,
): Promise<T[]> {
  if (!getSceneUnitSync(sceneId, unitId)) return Promise.resolve([])
  return Promise.resolve(items.filter((item) => item.sceneId === sceneId && item.unitId === unitId))
}

/**
 * 本地静态内容适配器：把只读静态内容（含派生关联、短语、句子、模拟题）
 * 包装为统一的异步 ContentRepository；不写入 IndexedDB，与用户学习数据物理分开。
 */
export const localContentProvider: ContentRepository = {
  words: {
    list: () => Promise.resolve([...allWords]),
    getById: (id) => Promise.resolve(findWord(id)),
    getByIds: (ids) =>
      Promise.resolve(
        ids.map((id) => findWord(id)).filter((word): word is Word => word !== undefined),
      ),
  },
  wordbooks: {
    list: () => Promise.resolve([...allWordbooks]),
    getById: (id) => Promise.resolve(findWordbook(id)),
  },
  wordbookWords: {
    list: () => Promise.resolve([...allWordbookWords]),
    listByWordbook: (wordbookId) =>
      Promise.resolve(allWordbookWords.filter((item) => item.wordbookId === wordbookId)),
    listByWord: (wordId) =>
      Promise.resolve(allWordbookWords.filter((item) => item.wordId === wordId)),
  },
  scenarios: {
    list: () => Promise.resolve([...sortedScenes]),
    listAvailable: () => Promise.resolve([...availableScenes]),
    getByIds: (ids) => {
      const uniqueIds = [...new Set(ids)]
      return Promise.resolve(
        uniqueIds.map((id) => findScene(id)).filter((scene): scene is Scene => scene !== undefined),
      )
    },
    getById: (id) => Promise.resolve(findScene(id)),
    listCategories: () => Promise.resolve([...SCENE_CATEGORIES]),
    getCategoryName: (categoryId: SceneCategoryId) =>
      Promise.resolve(
        SCENE_CATEGORIES.find((category) => category.id === categoryId)?.name ?? '场景',
      ),
  },
  scenarioUnits: {
    listByScene: (sceneId) => Promise.resolve(getSceneUnitsSync(sceneId)),
    get: (sceneId, unitId) => Promise.resolve(getSceneUnitSync(sceneId, unitId)),
  },
  scenarioWords: {
    list: () => Promise.resolve([...allScenarioWords]),
    listByScene: (sceneId) =>
      Promise.resolve(allScenarioWords.filter((item) => item.sceneId === sceneId)),
    listByWord: (wordId) =>
      Promise.resolve(allScenarioWords.filter((item) => item.wordId === wordId)),
  },
  phrases: {
    list: () => Promise.resolve([...allPhrases]),
    listByScene: (sceneId) =>
      Promise.resolve(allPhrases.filter((item) => item.sceneId === sceneId)),
    listByUnit: (sceneId, unitId) => listByUnit(allPhrases, sceneId, unitId),
  },
  sentences: {
    list: () => Promise.resolve([...allSentences]),
    listByScene: (sceneId) =>
      Promise.resolve(allSentences.filter((item) => item.sceneId === sceneId)),
    listByUnit: (sceneId, unitId) => listByUnit(allSentences, sceneId, unitId),
  },
  exercises: {
    list: () => Promise.resolve([...allExercises]),
    listByScene: (sceneId) =>
      Promise.resolve(allExercises.filter((item) => item.sceneId === sceneId)),
    listByUnit: (sceneId, unitId) => listByUnit(allExercises, sceneId, unitId),
  },
}
