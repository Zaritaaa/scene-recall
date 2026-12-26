import { getDataAccess } from '@/data'
import { toLocalDateKey } from '@/services/stats'
import { getWordDisplayStatus } from '@/services/vocabulary'
import type { Scene, SceneCategory, SceneUnit, SimulationQuestion, Word } from '@/types/content'
import { UNIT_STEP_COUNT } from '@/types/progress'
import type { UnitProgress } from '@/types/progress'
import type {
  SceneDetailData,
  SceneMapData,
  SceneMapNode,
  SceneMapRegion,
  SceneMapStatus,
  SceneUnitItem,
  SimulationStepResult,
  UnitLearningState,
  UnitStep,
  UnitStepMeta,
  UnitSummary,
  UnitWordView,
} from '@/types/scenario'

export const SCENE_MAP_STATUS_LABELS: Record<SceneMapStatus, string> = {
  completed: '已完成',
  in_progress: '学习中',
  not_started: '未开始',
  preparing: '单元精编中',
  coming_soon: '即将上线',
}

export const UNIT_LEARNING_STATUS_LABELS = {
  not_started: '未开始',
  in_progress: '学习中',
  completed: '已完成',
} as const

export const UNIT_STEP_META: readonly UnitStepMeta[] = [
  { step: 1, name: '场景导入', shortName: '导入', description: '认识人物、背景与学习目标' },
  { step: 2, name: '核心单词学习', shortName: '单词', description: '听发音、看释义与场景例句' },
  { step: 3, name: '常用短语学习', shortName: '短语', description: '记住母语者常用的表达' },
  { step: 4, name: '完整句子学习', shortName: '句子', description: '在真实语境中说出完整句子' },
  { step: 5, name: '情景模拟', shortName: '模拟', description: '选择题与填空题完成交流任务' },
  { step: 6, name: '学习总结', shortName: '总结', description: '回顾本单元收获与待复习词汇' },
]

export function getUnitStepMeta(step: number): UnitStepMeta {
  const safeStep = Math.min(Math.max(Math.trunc(step), 1), UNIT_STEP_COUNT) as UnitStep
  return UNIT_STEP_META[safeStep - 1] ?? UNIT_STEP_META[0]
}

/** 统计与场景关联的单词数：单词 sceneIds 或任一例句标注了该场景，同一单词只计一次 */
export function countRelatedWords(words: readonly Word[], sceneId: string): number {
  const matched = new Set<string>()
  for (const word of words) {
    if (
      word.sceneIds.includes(sceneId) ||
      word.examples.some((example) => example.sceneId === sceneId)
    ) {
      matched.add(word.id)
    }
  }
  return matched.size
}

export interface SceneProgressSummary {
  totalUnits: number
  completedUnits: number
  inProgressUnits: number
  progressPercent: number
}

export function getSceneProgressSummary(
  scene: Scene,
  sceneProgress: readonly UnitProgress[],
): SceneProgressSummary {
  const progressByUnitId = new Map(sceneProgress.map((item) => [item.unitId, item]))
  let completedUnits = 0
  let inProgressUnits = 0
  for (const unitId of scene.unitIds) {
    const progress = progressByUnitId.get(unitId)
    if (!progress) continue
    if (progress.status === 'completed') completedUnits += 1
    else inProgressUnits += 1
  }
  const totalUnits = scene.unitIds.length
  return {
    totalUnits,
    completedUnits,
    inProgressUnits,
    progressPercent: totalUnits > 0 ? Math.round((completedUnits / totalUnits) * 100) : 0,
  }
}

export function getSceneMapStatus(
  scene: Scene,
  sceneProgress: readonly UnitProgress[],
): SceneMapStatus {
  if (scene.status === 'coming_soon') return 'coming_soon'
  if (scene.unitIds.length === 0) return 'preparing'
  const summary = getSceneProgressSummary(scene, sceneProgress)
  if (summary.completedUnits === summary.totalUnits) return 'completed'
  if (summary.completedUnits > 0 || summary.inProgressUnits > 0) return 'in_progress'
  return 'not_started'
}

function resolveCategoryName(
  categories: readonly SceneCategory[],
  categoryId: SceneCategory['id'],
): string {
  return categories.find((category) => category.id === categoryId)?.name ?? '场景'
}

/** 组装场景地图：按类别分区、计算状态/进度/关联词数，并给出推荐学习路径 */
export function buildSceneMapData(
  scenes: readonly Scene[],
  categories: readonly SceneCategory[],
  words: readonly Word[],
  progressList: readonly UnitProgress[],
): SceneMapData {
  const progressBySceneId = new Map<string, UnitProgress[]>()
  for (const progress of progressList) {
    const list = progressBySceneId.get(progress.sceneId)
    if (list) list.push(progress)
    else progressBySceneId.set(progress.sceneId, [progress])
  }

  const availableScenes = scenes
    .filter((scene) => scene.status === 'available')
    .sort((a, b) => a.order - b.order)

  const recommendedSceneId = (() => {
    for (const scene of availableScenes) {
      if (scene.unitIds.length === 0) continue
      const summary = getSceneProgressSummary(scene, progressBySceneId.get(scene.id) ?? [])
      if (summary.completedUnits < summary.totalUnits) return scene.id
    }
    return null
  })()

  const nodeBySceneId = new Map<string, SceneMapNode>()

  const buildNode = (scene: Scene): SceneMapNode => {
    const sceneProgress = progressBySceneId.get(scene.id) ?? []
    const summary = getSceneProgressSummary(scene, sceneProgress)
    const node: SceneMapNode = {
      scene,
      categoryId: scene.categoryId,
      categoryName: resolveCategoryName(categories, scene.categoryId),
      status: getSceneMapStatus(scene, sceneProgress),
      isRecommended: scene.id === recommendedSceneId,
      totalUnits: summary.totalUnits,
      completedUnits: summary.completedUnits,
      inProgressUnits: summary.inProgressUnits,
      progressPercent: summary.progressPercent,
      wordCount: countRelatedWords(words, scene.id),
      isEnterable: scene.status === 'available',
    }
    nodeBySceneId.set(scene.id, node)
    return node
  }

  const regions: SceneMapRegion[] = categories.map((category) => {
    const nodes = scenes
      .filter((scene) => scene.categoryId === category.id)
      .sort((a, b) => a.order - b.order)
      .map(buildNode)
    return {
      category,
      nodes,
      availableCount: nodes.filter((node) => node.status !== 'coming_soon').length,
      completedCount: nodes.filter((node) => node.status === 'completed').length,
    }
  })

  const recommendedPath = availableScenes.map(
    (scene) => nodeBySceneId.get(scene.id) ?? buildNode(scene),
  )
  const availableNodes = recommendedPath
  const totalUnits = availableNodes.reduce((sum, node) => sum + node.totalUnits, 0)
  const completedUnits = availableNodes.reduce((sum, node) => sum + node.completedUnits, 0)

  return {
    regions,
    recommendedSceneId,
    recommendedPath,
    summary: {
      totalScenes: scenes.length,
      availableScenes: availableNodes.length,
      completedScenes: availableNodes.filter((node) => node.status === 'completed').length,
      inProgressScenes: availableNodes.filter((node) => node.status === 'in_progress').length,
      totalUnits,
      completedUnits,
    },
  }
}

export async function loadSceneMapData(): Promise<SceneMapData> {
  const { content, user } = getDataAccess()
  const [progressList, scenes, categories, words] = await Promise.all([
    user.userScenarios.list(),
    content.scenarios.list(),
    content.scenarios.listCategories(),
    content.words.list(),
  ])
  return buildSceneMapData(scenes, categories, words, progressList)
}

export async function loadSceneDetailData(sceneId: string): Promise<SceneDetailData | null> {
  const { content, user } = getDataAccess()
  const scene = await content.scenarios.getById(sceneId)
  if (!scene) return null

  const [progressList, unitContentList, allWords, categoryName] = await Promise.all([
    user.userScenarios.listByScene(sceneId),
    content.scenarioUnits.listByScene(sceneId),
    content.words.list(),
    content.scenarios.getCategoryName(scene.categoryId),
  ])
  const progressByUnitId = new Map(progressList.map((item) => [item.unitId, item]))
  const recommendedUnitId =
    unitContentList.find((unit) => progressByUnitId.get(unit.id)?.status !== 'completed')?.id ??
    null

  const units: SceneUnitItem[] = unitContentList.map((unit) => {
    const progress = progressByUnitId.get(unit.id) ?? null
    const status: SceneUnitItem['status'] = progress
      ? progress.status === 'completed'
        ? 'completed'
        : 'in_progress'
      : 'not_started'
    return {
      unit,
      progress,
      status,
      completedSteps: progress?.completedSteps ?? [],
      currentStep: progress?.currentStep ?? 1,
      bestSimulationScore: progress?.bestSimulationScore ?? null,
      lastSimulationScore: progress?.lastSimulationScore ?? null,
      attempts: progress?.attempts ?? 0,
      isRecommended: unit.id === recommendedUnitId,
    }
  })

  const summary = getSceneProgressSummary(scene, progressList)
  return {
    scene,
    categoryName,
    wordCount: countRelatedWords(allWords, sceneId),
    units,
    totalUnits: summary.totalUnits,
    completedUnits: summary.completedUnits,
    inProgressUnits: summary.inProgressUnits,
    progressPercent: summary.progressPercent,
    isCompleted: summary.totalUnits > 0 && summary.completedUnits === summary.totalUnits,
    recommendedUnitId,
  }
}

export function createInitialUnitProgress(
  sceneId: string,
  unitId: string,
  now: Date = new Date(),
): UnitProgress {
  const timestamp = now.toISOString()
  return {
    id: `${sceneId}:${unitId}`,
    sceneId,
    unitId,
    status: 'in_progress',
    currentStep: 1,
    completedSteps: [],
    bestSimulationScore: null,
    lastSimulationScore: null,
    attempts: 0,
    simulationAnswers: [],
    startedAt: timestamp,
    updatedAt: timestamp,
  }
}

function addCompletedStep(steps: readonly number[], step: number): number[] {
  if (!Number.isInteger(step) || step < 1 || step > UNIT_STEP_COUNT) return [...steps]
  return [...new Set([...steps, step])].sort((a, b) => a - b)
}

/** 判分归一化：忽略大小写、首尾与多余空格、标点符号和常见全半角差异 */
export function normalizeSimulationAnswer(value: string): string {
  return value
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[.,!?;:"'“”‘’()（）[\]{}<>_\-/\\，。！？；：、]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function gradeSimulationAnswer(question: SimulationQuestion, rawAnswer: string): boolean {
  const normalized = normalizeSimulationAnswer(rawAnswer)
  if (!normalized) return false
  if (question.kind === 'choice') {
    return normalized === normalizeSimulationAnswer(question.answer)
  }
  const candidates = [question.answer, ...(question.acceptedAnswers ?? [])]
  return candidates.some((candidate) => normalizeSimulationAnswer(candidate) === normalized)
}

/** 记录一轮模拟作答；当所有回合都完成时结算本次正确率、次数与最佳成绩 */
export function applySimulationAnswer(
  progress: UnitProgress,
  unit: SceneUnit,
  roundId: string,
  rawAnswer: string,
  now: Date = new Date(),
): SimulationStepResult | null {
  const round = unit.simulation.rounds.find((item) => item.id === roundId)
  if (!round) return null

  const existingAnswers = progress.simulationAnswers ?? []
  if (existingAnswers.some((item) => item.roundId === roundId)) return null

  const isCorrect = gradeSimulationAnswer(round.question, rawAnswer)
  const answers = [...existingAnswers, { roundId, answer: rawAnswer.trim(), isCorrect }]
  const answeredIds = new Set(answers.map((item) => item.roundId))
  const totalRounds = unit.simulation.rounds.length
  const attemptCompleted = unit.simulation.rounds.every((item) => answeredIds.has(item.id))
  const correctCount = answers.filter((item) => item.isCorrect).length

  let next: UnitProgress = {
    ...progress,
    simulationAnswers: answers,
    updatedAt: now.toISOString(),
  }
  let percent: number | null = null

  if (attemptCompleted) {
    percent = totalRounds > 0 ? Math.round((correctCount / totalRounds) * 100) : 0
    next = {
      ...next,
      attempts: progress.attempts + 1,
      lastSimulationScore: percent,
      bestSimulationScore:
        progress.bestSimulationScore === null
          ? percent
          : Math.max(progress.bestSimulationScore, percent),
      completedSteps: addCompletedStep(progress.completedSteps, 5),
    }
  }

  return {
    progress: next,
    roundId,
    isCorrect,
    attemptCompleted,
    correctCount,
    totalRounds,
    percent,
  }
}

export function restartSimulationProgress(
  progress: UnitProgress,
  now: Date = new Date(),
): UnitProgress {
  return {
    ...progress,
    simulationAnswers: [],
    updatedAt: now.toISOString(),
  }
}

/** 步骤 1–4 完成后进入下一步；步骤 5 完成后进入总结并标记整个单元完成 */
export function buildNextProgressFromStep(
  progress: UnitProgress,
  step: number,
  now: Date = new Date(),
): { progress: UnitProgress; completesUnit: boolean } | null {
  if (!Number.isInteger(step) || step < 1 || step >= UNIT_STEP_COUNT) return null
  const timestamp = now.toISOString()

  if (step === 5) {
    if (!progress.completedSteps.includes(5)) return null
    const completedSteps = addCompletedStep(addCompletedStep(progress.completedSteps, 5), 6)
    return {
      progress: {
        ...progress,
        status: 'completed',
        currentStep: 6,
        completedSteps,
        completedAt: progress.completedAt ?? timestamp,
        updatedAt: timestamp,
      },
      completesUnit: true,
    }
  }

  return {
    progress: {
      ...progress,
      currentStep: step + 1,
      completedSteps: addCompletedStep(progress.completedSteps, step),
      updatedAt: timestamp,
    },
    completesUnit: false,
  }
}

export function canAdvanceFromStep(progress: UnitProgress, step: number): boolean {
  if (step < 1 || step >= UNIT_STEP_COUNT) return false
  if (step === 5) return progress.completedSteps.includes(5)
  return true
}

export function buildPrevProgress(progress: UnitProgress, now: Date = new Date()): UnitProgress {
  return {
    ...progress,
    currentStep: Math.max(1, progress.currentStep - 1),
    updatedAt: now.toISOString(),
  }
}

/** 学习总结：已掌握 = 基本掌握 + 已掌握；待复习 = 到期且未掌握；其余状态如实单列 */
export function buildUnitSummary(
  unit: SceneUnit,
  words: readonly UnitWordView[],
  progress: UnitProgress,
  sceneUnitProgress: readonly UnitProgress[],
  sceneTotalUnits: number,
): UnitSummary {
  const masteredWords = words.filter(
    (word) => word.displayStatus === 'familiar' || word.displayStatus === 'mastered',
  )
  const dueWords = words.filter((word) => word.displayStatus === 'due')
  const learningWords = words.filter((word) => word.displayStatus === 'learning')
  const newWords = words.filter((word) => word.displayStatus === 'new')

  const total = unit.simulation.rounds.length
  const answers = progress.simulationAnswers ?? []
  const answerByRoundId = new Map(answers.map((item) => [item.roundId, item]))
  const attemptComplete =
    total > 0 && unit.simulation.rounds.every((round) => answerByRoundId.has(round.id))

  let simulationCorrect = 0
  let simulationPercent: number | null = null
  if (attemptComplete) {
    simulationCorrect = answers.filter((item) => item.isCorrect).length
    simulationPercent = total > 0 ? Math.round((simulationCorrect / total) * 100) : null
  } else if (progress.lastSimulationScore !== null) {
    simulationPercent = progress.lastSimulationScore
    simulationCorrect = Math.round((progress.lastSimulationScore / 100) * total)
  }

  const completedUnitIds = new Set(
    sceneUnitProgress.filter((item) => item.status === 'completed').map((item) => item.unitId),
  )
  const sceneCompletedUnits = completedUnitIds.size

  return {
    masteredWords,
    dueWords,
    learningWords,
    newWords,
    phraseCount: unit.phrases.length,
    sentenceCount: unit.sentences.length,
    simulationCorrect,
    simulationTotal: total,
    simulationPercent,
    sceneCompletedUnits,
    sceneTotalUnits,
    sceneProgressPercent:
      sceneTotalUnits > 0 ? Math.round((sceneCompletedUnits / sceneTotalUnits) * 100) : 0,
    sceneCompleted: sceneTotalUnits > 0 && sceneCompletedUnits === sceneTotalUnits,
  }
}

export async function loadUnitLearningState(
  sceneId: string,
  unitId: string,
  now: Date = new Date(),
): Promise<UnitLearningState> {
  const { content, user } = getDataAccess()
  const scene = await content.scenarios.getById(sceneId)
  const unit = await content.scenarioUnits.get(sceneId, unitId)
  if (!scene || !unit) return { status: 'not-found' }

  const unitWordIds = unit.words.map((item) => item.wordId)
  const [storedProgress, sceneProgressList, wordProgressList, wordList, categoryName] =
    await Promise.all([
      user.userScenarios.getByUnit(sceneId, unitId),
      user.userScenarios.listByScene(sceneId),
      user.userWords.listByIds(unitWordIds),
      content.words.getByIds(unitWordIds),
      content.scenarios.getCategoryName(scene.categoryId),
    ])
  const progress = storedProgress ?? createInitialUnitProgress(sceneId, unitId, now)

  const progressByWordId = new Map(wordProgressList.map((item) => [item.wordId, item]))
  const wordById = new Map(wordList.map((word) => [word.id, word]))
  const words: UnitWordView[] = []
  for (const entry of unit.words) {
    const word = wordById.get(entry.wordId)
    if (!word) continue
    const wordProgress = progressByWordId.get(word.id) ?? null
    words.push({
      wordId: word.id,
      text: word.text,
      phonetic: word.phonetic,
      meanings: word.meanings,
      collocations: word.collocations,
      imageUrl: word.imageUrl,
      sense: entry.sense,
      example: entry.example,
      progress: wordProgress,
      displayStatus: getWordDisplayStatus(wordProgress, now),
      isFavorite: wordProgress?.isFavorite ?? false,
    })
  }

  const unitIndex = scene.unitIds.indexOf(unit.id)
  const mergedSceneProgress = [
    ...sceneProgressList.filter((item) => item.unitId !== unitId),
    progress,
  ]
  const answers = progress.simulationAnswers ?? []

  return {
    status: 'ready',
    data: {
      scene,
      categoryName,
      unit,
      unitIndex,
      unitTotal: scene.unitIds.length,
      prevUnitId: scene.unitIds[unitIndex - 1] ?? null,
      nextUnitId: scene.unitIds[unitIndex + 1] ?? null,
      words,
      progress,
      completedSteps: progress.completedSteps,
      simulationAnswers: answers,
      simulationCorrectCount: answers.filter((item) => item.isCorrect).length,
      simulationTotal: unit.simulation.rounds.length,
      summary: buildUnitSummary(unit, words, progress, mergedSceneProgress, scene.unitIds.length),
    },
  }
}

export async function ensureUnitStarted(
  sceneId: string,
  unitId: string,
  now: Date = new Date(),
): Promise<UnitProgress> {
  const { content, user } = getDataAccess()
  const scene = await content.scenarios.getById(sceneId)
  const unit = await content.scenarioUnits.get(sceneId, unitId)
  if (!scene || !unit) throw new Error('场景单元不存在')
  return user.userScenarios.ensure(createInitialUnitProgress(sceneId, unitId, now))
}

/** 步骤 1–4 点击下一步：标记当前步骤完成并前进；步骤 5 → 总结：标记单元完成 */
export async function advanceFromStep(
  sceneId: string,
  unitId: string,
  step: number,
  now: Date = new Date(),
): Promise<UnitProgress> {
  const { content, user } = getDataAccess()
  const scene = await content.scenarios.getById(sceneId)
  const unit = await content.scenarioUnits.get(sceneId, unitId)
  if (!scene || !unit) throw new Error('场景单元不存在')

  const existing = await user.userScenarios.ensure(createInitialUnitProgress(sceneId, unitId, now))
  const transition = buildNextProgressFromStep(existing, step, now)
  if (!transition) throw new Error('请先完成当前步骤，再继续下一步')

  if (transition.completesUnit) {
    await user.userScenarios.save(transition.progress, {
      unitCompletion: {
        dateKey: toLocalDateKey(now),
        sceneUnitIds: scene.unitIds,
      },
    })
  } else {
    await user.userScenarios.save(transition.progress)
  }
  return transition.progress
}

export async function moveToPrevStep(
  sceneId: string,
  unitId: string,
  now: Date = new Date(),
): Promise<UnitProgress> {
  const { content, user } = getDataAccess()
  const scene = await content.scenarios.getById(sceneId)
  const unit = await content.scenarioUnits.get(sceneId, unitId)
  if (!scene || !unit) throw new Error('场景单元不存在')
  const existing = await user.userScenarios.ensure(createInitialUnitProgress(sceneId, unitId, now))
  if (existing.currentStep <= 1) return existing
  const next = buildPrevProgress(existing, now)
  await user.userScenarios.save(next)
  return next
}

export async function submitSimulationAnswer(
  sceneId: string,
  unitId: string,
  roundId: string,
  rawAnswer: string,
  now: Date = new Date(),
): Promise<SimulationStepResult> {
  const { content, user } = getDataAccess()
  const scene = await content.scenarios.getById(sceneId)
  const unit = await content.scenarioUnits.get(sceneId, unitId)
  if (!scene || !unit) throw new Error('场景单元不存在')

  const existing = await user.userScenarios.ensure(createInitialUnitProgress(sceneId, unitId, now))
  const result = applySimulationAnswer(existing, unit, roundId, rawAnswer, now)
  if (!result) throw new Error('本轮题目无法提交，请刷新页面后重试')

  if (result.attemptCompleted) {
    await user.userScenarios.save(result.progress, {
      simulationSummary: {
        dateKey: toLocalDateKey(now),
        correct: result.correctCount,
        total: result.totalRounds,
      },
    })
  } else {
    await user.userScenarios.save(result.progress)
  }
  return result
}

export async function restartSimulation(
  sceneId: string,
  unitId: string,
  now: Date = new Date(),
): Promise<UnitProgress> {
  const { content, user } = getDataAccess()
  const scene = await content.scenarios.getById(sceneId)
  const unit = await content.scenarioUnits.get(sceneId, unitId)
  if (!scene || !unit) throw new Error('场景单元不存在')
  const existing = await user.userScenarios.ensure(createInitialUnitProgress(sceneId, unitId, now))
  const next = restartSimulationProgress(existing, now)
  await user.userScenarios.save(next)
  return next
}
