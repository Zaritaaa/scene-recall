import 'fake-indexeddb/auto'
import { afterAll, beforeEach, describe, expect, it } from 'vitest'
import { db } from '@/data/db/database'
import {
  getAllWords,
  getSceneUnits,
  getWordById,
  listSceneCategories,
  listScenes,
} from '@/data/repositories/content-repository'
import { getUnitProgress } from '@/data/repositories/scenario-repository'
import { getDailyStats } from '@/data/repositories/stats-repository'
import { getWordProgress } from '@/data/repositories/vocabulary-repository'
import {
  advanceFromStep,
  applySimulationAnswer,
  buildNextProgressFromStep,
  buildPrevProgress,
  buildSceneMapData,
  buildUnitSummary,
  canAdvanceFromStep,
  countRelatedWords,
  createInitialUnitProgress,
  ensureUnitStarted,
  getSceneMapStatus,
  getSceneProgressSummary,
  gradeSimulationAnswer,
  loadSceneDetailData,
  loadSceneMapData,
  loadUnitLearningState,
  moveToPrevStep,
  normalizeSimulationAnswer,
  restartSimulation,
  restartSimulationProgress,
  submitSimulationAnswer,
} from '@/services/scenario'
import { toLocalDateKey } from '@/services/stats'
import { setWordFavorite, setWordPhase } from '@/services/vocabulary'
import type { Scene, SceneUnit, SimulationQuestion } from '@/types/content'
import type { UnitProgress } from '@/types/progress'
import type { SimulationStepResult, UnitWordView } from '@/types/scenario'

const DAY_MS = 24 * 60 * 60 * 1000
const NOW = new Date(2026, 11, 26, 10, 0, 0)
const EARLIER = new Date(NOW.getTime() - 10 * DAY_MS)
const COFFEE = 'coffee-shop'
const UNIT_1 = 'coffee-shop-placing-an-order'
const UNIT_2 = 'coffee-shop-choosing-milk'
const UNIT_3 = 'coffee-shop-customizing-your-drink'
const COFFEE_UNIT_IDS = [
  UNIT_1,
  UNIT_2,
  UNIT_3,
  'coffee-shop-making-recommendations',
  'coffee-shop-handling-problems',
  'coffee-shop-beyond-the-counter',
]

function requireScene(sceneId: string): Scene {
  const scene = listScenes().find((item) => item.id === sceneId)
  if (!scene) throw new Error(`测试数据缺少场景：${sceneId}`)
  return scene
}

function requireUnit(sceneId: string, unitId: string): SceneUnit {
  const unit = getSceneUnits(sceneId).find((item) => item.id === unitId)
  if (!unit) throw new Error(`测试数据缺少单元：${sceneId}/${unitId}`)
  return unit
}

function makeUnitProgress(
  sceneId: string,
  unitId: string,
  overrides: Partial<UnitProgress> = {},
): UnitProgress {
  return { ...createInitialUnitProgress(sceneId, unitId, NOW), ...overrides }
}

function completedProgress(sceneId: string, unitId: string): UnitProgress {
  return makeUnitProgress(sceneId, unitId, {
    status: 'completed',
    currentStep: 6,
    completedSteps: [1, 2, 3, 4, 5, 6],
    completedAt: NOW.toISOString(),
  })
}

function makeWordView(wordId: string, displayStatus: UnitWordView['displayStatus']): UnitWordView {
  return {
    wordId,
    text: wordId,
    phonetic: '',
    meanings: [],
    collocations: [],
    imageUrl: '',
    sense: '',
    example: { en: '', zh: '' },
    progress: null,
    displayStatus,
    isFavorite: false,
  }
}

function requireProgress(record: UnitProgress | undefined): UnitProgress {
  if (!record) throw new Error('单元进度记录不应为空')
  return record
}

function requireResult(result: SimulationStepResult | null): SimulationStepResult {
  if (!result) throw new Error('模拟作答结果不应为空')
  return result
}

function requireTransition(result: ReturnType<typeof buildNextProgressFromStep>) {
  if (!result) throw new Error('步骤推进结果不应为空')
  return result
}

async function reachSimulation(sceneId: string, unitId: string, now: Date): Promise<void> {
  await ensureUnitStarted(sceneId, unitId, now)
  for (let step = 1; step <= 4; step += 1) {
    await advanceFromStep(sceneId, unitId, step, now)
  }
}

async function completeUnitById(
  sceneId: string,
  unitId: string,
  now: Date,
  allCorrect = true,
): Promise<UnitProgress> {
  await reachSimulation(sceneId, unitId, now)
  const unit = requireUnit(sceneId, unitId)
  for (const round of unit.simulation.rounds) {
    const answer = allCorrect ? round.question.answer : '__wrong__'
    await submitSimulationAnswer(sceneId, unitId, round.id, answer, now)
  }
  return advanceFromStep(sceneId, unitId, 5, now)
}

describe('场景地图与内容规则', () => {
  it('15 个场景覆盖 5 个类别且每类 3 个，当前仅咖啡店有完整单元', () => {
    const scenes = listScenes()
    const categories = listSceneCategories()
    expect(scenes).toHaveLength(15)
    expect(categories).toHaveLength(5)
    for (const category of categories) {
      expect(scenes.filter((scene) => scene.categoryId === category.id)).toHaveLength(3)
    }
    expect(
      scenes
        .filter((scene) => scene.status === 'available')
        .map((scene) => scene.id)
        .sort(),
    ).toEqual(['airport', 'coffee-shop', 'restaurant'])
    expect(scenes.filter((scene) => scene.status === 'coming_soon')).toHaveLength(12)

    const coffeeUnits = getSceneUnits(COFFEE)
    expect(coffeeUnits.map((unit) => unit.id)).toEqual(COFFEE_UNIT_IDS)
    expect(getSceneUnits('restaurant')).toEqual([])
    expect(getSceneUnits('airport')).toEqual([])
    for (const unit of coffeeUnits) {
      expect(unit.sceneId).toBe(COFFEE)
      expect(unit.words).toHaveLength(3)
      expect(unit.phrases).toHaveLength(3)
      expect(unit.sentences).toHaveLength(3)
      expect(unit.simulation.rounds).toHaveLength(3)
      for (const entry of unit.words) {
        expect(getWordById(entry.wordId)).toBeDefined()
      }
    }
  })

  it('场景关联词汇只统计唯一单词，咖啡店 / 餐厅 / 机场数量真实', () => {
    const words = getAllWords()
    expect(countRelatedWords(words, COFFEE)).toBe(10)
    expect(countRelatedWords(words, 'restaurant')).toBe(17)
    expect(countRelatedWords(words, 'airport')).toBe(16)
    expect(countRelatedWords(words, 'hotel')).toBe(0)

    const data = buildSceneMapData(listScenes(), listSceneCategories(), words, [])
    const byId = new Map(
      data.regions.flatMap((region) => region.nodes).map((node) => [node.scene.id, node]),
    )
    expect(byId.get(COFFEE)?.wordCount).toBe(10)
    expect(byId.get('restaurant')?.wordCount).toBe(17)
    expect(byId.get('airport')?.wordCount).toBe(16)
  })

  it('未学习时地图按 5 个类别分区，推荐咖啡店并展示真实可用状态', () => {
    const data = buildSceneMapData(listScenes(), listSceneCategories(), getAllWords(), [])
    expect(data.regions).toHaveLength(5)
    for (const region of data.regions) {
      expect(region.nodes).toHaveLength(3)
    }
    expect(data.recommendedSceneId).toBe(COFFEE)
    expect(data.recommendedPath.map((node) => node.scene.id)).toEqual([
      'coffee-shop',
      'restaurant',
      'airport',
    ])

    const byId = new Map(
      data.regions.flatMap((region) => region.nodes).map((node) => [node.scene.id, node]),
    )
    expect(byId.get(COFFEE)).toMatchObject({
      status: 'not_started',
      isRecommended: true,
      isEnterable: true,
      totalUnits: 6,
      completedUnits: 0,
      wordCount: 10,
    })
    expect(byId.get('restaurant')).toMatchObject({
      status: 'preparing',
      isRecommended: false,
      isEnterable: true,
      totalUnits: 0,
      wordCount: 17,
    })
    expect(byId.get('airport')).toMatchObject({
      status: 'preparing',
      isRecommended: false,
      isEnterable: true,
      totalUnits: 0,
      wordCount: 16,
    })
    expect(byId.get('hotel')).toMatchObject({
      status: 'coming_soon',
      isRecommended: false,
      isEnterable: false,
      totalUnits: 0,
      wordCount: 0,
    })
    expect(data.summary).toEqual({
      totalScenes: 15,
      availableScenes: 3,
      completedScenes: 0,
      inProgressScenes: 0,
      totalUnits: 6,
      completedUnits: 0,
    })

    const availableCountByCategory = Object.fromEntries(
      data.regions.map((region) => [region.category.id, region.availableCount]),
    )
    expect(availableCountByCategory).toEqual({
      'life-services': 2,
      travel: 1,
      business: 0,
      social: 0,
      academic: 0,
    })
    for (const region of data.regions) {
      expect(region.completedCount).toBe(0)
    }
  })

  it('推荐起点只在有单元且未完成的场景中产生，咖啡店完成后推荐为 null', () => {
    const scenes = listScenes()
    const categories = listSceneCategories()
    const words = getAllWords()

    const partialProgress = [completedProgress(COFFEE, UNIT_1), makeUnitProgress(COFFEE, UNIT_2)]
    const partialData = buildSceneMapData(scenes, categories, words, partialProgress)
    const partialCoffee = partialData.regions
      .flatMap((region) => region.nodes)
      .find((node) => node.scene.id === COFFEE)
    expect(partialCoffee).toMatchObject({
      status: 'in_progress',
      isRecommended: true,
      completedUnits: 1,
      inProgressUnits: 1,
      progressPercent: 17,
    })
    expect(partialData.recommendedSceneId).toBe(COFFEE)
    expect(partialData.summary).toMatchObject({
      inProgressScenes: 1,
      completedScenes: 0,
      completedUnits: 1,
    })

    const allCompleted = COFFEE_UNIT_IDS.map((unitId) => completedProgress(COFFEE, unitId))
    const doneData = buildSceneMapData(scenes, categories, words, allCompleted)
    const coffeeNode = doneData.regions
      .flatMap((region) => region.nodes)
      .find((node) => node.scene.id === COFFEE)
    expect(coffeeNode).toMatchObject({
      status: 'completed',
      isRecommended: false,
      completedUnits: 6,
      progressPercent: 100,
    })
    expect(doneData.recommendedSceneId).toBeNull()
    expect(doneData.recommendedPath).toHaveLength(3)
    expect(doneData.recommendedPath[0]).toMatchObject({
      scene: { id: COFFEE },
      status: 'completed',
      isRecommended: false,
    })
    expect(
      doneData.recommendedPath
        .slice(1)
        .map((node) => [node.scene.id, node.status, node.isRecommended]),
    ).toEqual([
      ['restaurant', 'preparing', false],
      ['airport', 'preparing', false],
    ])
    expect(doneData.summary).toEqual({
      totalScenes: 15,
      availableScenes: 3,
      completedScenes: 1,
      inProgressScenes: 0,
      totalUnits: 6,
      completedUnits: 6,
    })
  })

  it('场景状态推导：未开始 / 学习中 / 已完成 / 精编中 / 即将上线', () => {
    const coffee = requireScene(COFFEE)
    const restaurant = requireScene('restaurant')
    const hotel = requireScene('hotel')

    expect(getSceneMapStatus(coffee, [])).toBe('not_started')
    expect(getSceneMapStatus(coffee, [makeUnitProgress(COFFEE, UNIT_1)])).toBe('in_progress')
    expect(getSceneMapStatus(coffee, [completedProgress(COFFEE, UNIT_1)])).toBe('in_progress')
    expect(
      getSceneMapStatus(
        coffee,
        COFFEE_UNIT_IDS.map((unitId) => completedProgress(COFFEE, unitId)),
      ),
    ).toBe('completed')
    expect(getSceneMapStatus(coffee, [completedProgress(COFFEE, 'unknown-unit')])).toBe(
      'not_started',
    )
    expect(getSceneMapStatus(restaurant, [])).toBe('preparing')
    expect(getSceneMapStatus(hotel, [completedProgress('hotel', 'anything')])).toBe('coming_soon')

    expect(
      getSceneProgressSummary(coffee, [
        completedProgress(COFFEE, UNIT_1),
        makeUnitProgress(COFFEE, UNIT_2),
        completedProgress(COFFEE, 'unknown-unit'),
      ]),
    ).toEqual({
      totalUnits: 6,
      completedUnits: 1,
      inProgressUnits: 1,
      progressPercent: 17,
    })
    expect(getSceneProgressSummary(restaurant, [])).toEqual({
      totalUnits: 0,
      completedUnits: 0,
      inProgressUnits: 0,
      progressPercent: 0,
    })
  })
})

describe('步骤推进与模拟判分', () => {
  it('模拟判分归一化：忽略大小写、空格与标点，并支持 acceptedAnswers', () => {
    expect(normalizeSimulationAnswer('  Counter!  ')).toBe('counter')
    expect(normalizeSimulationAnswer('ＣＯＵＮＴＥＲ！')).toBe('counter')
    expect(normalizeSimulationAnswer('  I’d   like  it ')).toBe('i d like it')
    expect(normalizeSimulationAnswer("I'd like it")).toBe('i d like it')
    expect(normalizeSimulationAnswer('the-counter')).toBe('the counter')
    expect(normalizeSimulationAnswer('  ... !!!  ')).toBe('')

    const choiceQuestion: SimulationQuestion = {
      kind: 'choice',
      prompt: 'What would you like to drink?',
      options: ['A small latte', 'A medium latte', 'A large latte'],
      answer: 'A medium latte',
    }
    expect(gradeSimulationAnswer(choiceQuestion, ' a medium   latte! ')).toBe(true)
    expect(gradeSimulationAnswer(choiceQuestion, 'A small latte')).toBe(false)
    expect(gradeSimulationAnswer(choiceQuestion, '')).toBe(false)

    const fillQuestion: SimulationQuestion = {
      kind: 'fill',
      prompt: 'Your order will be ready at the ______.',
      answer: 'counter',
      acceptedAnswers: ['counter', 'the counter'],
    }
    expect(gradeSimulationAnswer(fillQuestion, 'Counter')).toBe(true)
    expect(gradeSimulationAnswer(fillQuestion, 'THE COUNTER.')).toBe(true)
    expect(gradeSimulationAnswer(fillQuestion, 'counters')).toBe(false)
    expect(gradeSimulationAnswer(fillQuestion, ' !!! ')).toBe(false)
    expect(gradeSimulationAnswer({ kind: 'fill', prompt: '_', answer: 'flavor' }, 'flavour')).toBe(
      false,
    )
    expect(
      gradeSimulationAnswer(
        { kind: 'fill', prompt: '_', answer: 'flavor', acceptedAnswers: ['flavour'] },
        'Flavour!',
      ),
    ).toBe(true)
  })

  it('情景模拟逐题保存：答完所有题才结算正确率、次数与最佳成绩，并标记步骤 5 完成', () => {
    const unit = requireUnit(COFFEE, UNIT_1)
    const [roundA, roundB, roundC] = unit.simulation.rounds
    if (!roundA || !roundB || !roundC) throw new Error('测试单元模拟题不足 3 题')

    let progress = createInitialUnitProgress(COFFEE, UNIT_1, NOW)
    const first = requireResult(
      applySimulationAnswer(progress, unit, roundA.id, 'A small latte', NOW),
    )
    expect(first).toMatchObject({
      roundId: roundA.id,
      isCorrect: false,
      attemptCompleted: false,
      correctCount: 0,
      totalRounds: 3,
      percent: null,
    })
    progress = first.progress
    expect(progress.simulationAnswers).toEqual([
      { roundId: roundA.id, answer: 'A small latte', isCorrect: false },
    ])
    expect(progress).toMatchObject({
      attempts: 0,
      bestSimulationScore: null,
      lastSimulationScore: null,
      completedSteps: [],
    })

    expect(applySimulationAnswer(progress, unit, roundA.id, 'A medium latte', NOW)).toBeNull()
    expect(applySimulationAnswer(progress, unit, 'unknown-round', 'x', NOW)).toBeNull()

    const second = requireResult(
      applySimulationAnswer(progress, unit, roundB.id, 'A blueberry muffin', NOW),
    )
    expect(second).toMatchObject({
      isCorrect: true,
      attemptCompleted: false,
      correctCount: 1,
      percent: null,
    })
    progress = second.progress

    const third = requireResult(
      applySimulationAnswer(progress, unit, roundC.id, ' Counter!! ', NOW),
    )
    expect(third).toMatchObject({
      isCorrect: true,
      attemptCompleted: true,
      correctCount: 2,
      totalRounds: 3,
      percent: 67,
    })
    progress = third.progress
    expect(progress.simulationAnswers?.map((item) => item.answer)).toEqual([
      'A small latte',
      'A blueberry muffin',
      'Counter!!',
    ])
    expect(progress).toMatchObject({
      attempts: 1,
      lastSimulationScore: 67,
      bestSimulationScore: 67,
    })
    expect(progress.completedSteps).toContain(5)

    const restarted = restartSimulationProgress(progress, NOW)
    expect(restarted.simulationAnswers).toEqual([])
    expect(restarted).toMatchObject({
      attempts: 1,
      lastSimulationScore: 67,
      bestSimulationScore: 67,
    })
    expect(restarted.completedSteps).toContain(5)

    let retake = restarted
    for (const round of unit.simulation.rounds) {
      retake = requireResult(
        applySimulationAnswer(retake, unit, round.id, round.question.answer, NOW),
      ).progress
    }
    expect(retake).toMatchObject({
      attempts: 2,
      lastSimulationScore: 100,
      bestSimulationScore: 100,
    })
    expect(retake.completedSteps).toContain(5)

    let worse = restartSimulationProgress(retake, NOW)
    for (const round of unit.simulation.rounds) {
      worse = requireResult(applySimulationAnswer(worse, unit, round.id, '__wrong__', NOW)).progress
    }
    expect(worse).toMatchObject({
      attempts: 3,
      lastSimulationScore: 0,
      bestSimulationScore: 100,
    })
  })

  it('步骤推进：步骤 1–4 不完成单元，步骤 5 必须完成模拟后才能进入总结', () => {
    const initial = createInitialUnitProgress(COFFEE, UNIT_1, NOW)
    expect(canAdvanceFromStep(initial, 1)).toBe(true)
    expect(canAdvanceFromStep(initial, 5)).toBe(false)
    expect(canAdvanceFromStep(initial, 6)).toBe(false)
    expect(canAdvanceFromStep(initial, 0)).toBe(false)
    expect(buildNextProgressFromStep(initial, 0, NOW)).toBeNull()
    expect(buildNextProgressFromStep(initial, 5, NOW)).toBeNull()
    expect(buildNextProgressFromStep(initial, 6, NOW)).toBeNull()

    let progress = initial
    for (let step = 1; step <= 4; step += 1) {
      const transition = requireTransition(buildNextProgressFromStep(progress, step, NOW))
      expect(transition.completesUnit).toBe(false)
      expect(transition.progress.currentStep).toBe(step + 1)
      expect(transition.progress.completedSteps).toContain(step)
      progress = transition.progress
    }
    expect(progress).toMatchObject({
      status: 'in_progress',
      currentStep: 5,
      completedSteps: [1, 2, 3, 4],
    })
    expect(canAdvanceFromStep(progress, 5)).toBe(false)
    expect(buildNextProgressFromStep(progress, 5, NOW)).toBeNull()

    const readyForSummary: UnitProgress = {
      ...progress,
      completedSteps: [1, 2, 3, 4, 5],
      simulationAnswers: [],
    }
    expect(canAdvanceFromStep(readyForSummary, 5)).toBe(true)
    const finish = requireTransition(buildNextProgressFromStep(readyForSummary, 5, NOW))
    expect(finish.completesUnit).toBe(true)
    expect(finish.progress).toMatchObject({
      status: 'completed',
      currentStep: 6,
      completedSteps: [1, 2, 3, 4, 5, 6],
    })
    expect(finish.progress.completedAt).toBe(NOW.toISOString())

    const firstCompletedAt = '2026-12-25T08:00:00.000Z'
    const repeat = requireTransition(
      buildNextProgressFromStep(
        { ...readyForSummary, status: 'completed', completedAt: firstCompletedAt },
        5,
        NOW,
      ),
    )
    expect(repeat.completesUnit).toBe(true)
    expect(repeat.progress.completedAt).toBe(firstCompletedAt)

    expect(buildPrevProgress(finish.progress, NOW).currentStep).toBe(5)
    expect(buildPrevProgress(initial, NOW).currentStep).toBe(1)
  })

  it('学习总结分类：已掌握 = 基本掌握 + 已掌握，待复习独立，其余状态如实单列', () => {
    const unit = requireUnit(COFFEE, UNIT_1)
    const words = [
      makeWordView('w-new', 'new'),
      makeWordView('w-learning', 'learning'),
      makeWordView('w-due', 'due'),
      makeWordView('w-familiar', 'familiar'),
      makeWordView('w-mastered', 'mastered'),
    ]
    const partialProgress: UnitProgress[] = [
      completedProgress(COFFEE, UNIT_1),
      completedProgress(COFFEE, UNIT_2),
      makeUnitProgress(COFFEE, UNIT_3),
    ]
    const summary = buildUnitSummary(
      unit,
      words,
      createInitialUnitProgress(COFFEE, UNIT_1, NOW),
      partialProgress,
      6,
    )
    expect(summary.masteredWords.map((word) => word.wordId)).toEqual(['w-familiar', 'w-mastered'])
    expect(summary.dueWords.map((word) => word.wordId)).toEqual(['w-due'])
    expect(summary.learningWords.map((word) => word.wordId)).toEqual(['w-learning'])
    expect(summary.newWords.map((word) => word.wordId)).toEqual(['w-new'])
    expect(summary.phraseCount).toBe(3)
    expect(summary.sentenceCount).toBe(3)
    expect(summary.sceneCompletedUnits).toBe(2)
    expect(summary.sceneTotalUnits).toBe(6)
    expect(summary.sceneProgressPercent).toBe(33)
    expect(summary.sceneCompleted).toBe(false)
    expect(summary.simulationTotal).toBe(3)
    expect(summary.simulationPercent).toBeNull()
    expect(summary.simulationCorrect).toBe(0)

    const fallback = buildUnitSummary(
      unit,
      words,
      { ...createInitialUnitProgress(COFFEE, UNIT_1, NOW), lastSimulationScore: 67 },
      partialProgress,
      6,
    )
    expect(fallback.simulationPercent).toBe(67)
    expect(fallback.simulationCorrect).toBe(2)

    const answered = {
      ...createInitialUnitProgress(COFFEE, UNIT_1, NOW),
      simulationAnswers: [
        { roundId: 'u1-drink-choice', answer: 'A medium latte', isCorrect: true },
        { roundId: 'u1-snack-choice', answer: 'A blueberry muffin', isCorrect: true },
        { roundId: 'u1-pickup-fill', answer: 'counter', isCorrect: false },
      ],
    }
    const fromAnswers = buildUnitSummary(
      unit,
      words,
      answered,
      COFFEE_UNIT_IDS.map((unitId) => completedProgress(COFFEE, unitId)),
      6,
    )
    expect(fromAnswers.simulationCorrect).toBe(2)
    expect(fromAnswers.simulationPercent).toBe(67)
    expect(fromAnswers.sceneCompletedUnits).toBe(6)
    expect(fromAnswers.sceneProgressPercent).toBe(100)
    expect(fromAnswers.sceneCompleted).toBe(true)
  })
})

describe('单元学习进度持久化', () => {
  beforeEach(async () => {
    if (!db.isOpen()) await db.open()
    await Promise.all(db.tables.map((table) => table.clear()))
  })

  afterAll(async () => {
    db.close()
    await db.delete()
  })

  it('场景详情：推荐第一个未完成单元，精编中与即将上线场景不显示虚假进度', async () => {
    const emptyDetail = await loadSceneDetailData(COFFEE)
    if (!emptyDetail) throw new Error('咖啡店详情不应为空')
    expect(emptyDetail).toMatchObject({
      categoryName: '生活服务',
      wordCount: 10,
      totalUnits: 6,
      completedUnits: 0,
      inProgressUnits: 0,
      progressPercent: 0,
      isCompleted: false,
      recommendedUnitId: UNIT_1,
    })
    expect(emptyDetail.units.map((item) => item.unit.id)).toEqual(COFFEE_UNIT_IDS)
    expect(
      emptyDetail.units.every(
        (item) =>
          item.status === 'not_started' &&
          item.currentStep === 1 &&
          item.completedSteps.length === 0,
      ),
    ).toBe(true)
    expect(emptyDetail.units.map((item) => item.isRecommended)).toEqual([
      true,
      false,
      false,
      false,
      false,
      false,
    ])

    await ensureUnitStarted(COFFEE, UNIT_1, NOW)
    await advanceFromStep(COFFEE, UNIT_1, 1, NOW)
    const startedDetail = await loadSceneDetailData(COFFEE)
    expect(startedDetail?.recommendedUnitId).toBe(UNIT_1)
    expect(startedDetail?.inProgressUnits).toBe(1)
    expect(startedDetail?.units[0]).toMatchObject({
      status: 'in_progress',
      currentStep: 2,
      completedSteps: [1],
      isRecommended: true,
    })

    await completeUnitById(COFFEE, UNIT_1, NOW)
    const detailAfterFirst = await loadSceneDetailData(COFFEE)
    expect(detailAfterFirst).toMatchObject({
      completedUnits: 1,
      inProgressUnits: 0,
      progressPercent: 17,
      isCompleted: false,
      recommendedUnitId: UNIT_2,
    })
    expect(detailAfterFirst?.units[0]?.status).toBe('completed')
    expect(detailAfterFirst?.units[1]?.isRecommended).toBe(true)

    const restaurantDetail = await loadSceneDetailData('restaurant')
    expect(restaurantDetail).toMatchObject({
      wordCount: 17,
      totalUnits: 0,
      completedUnits: 0,
      inProgressUnits: 0,
      progressPercent: 0,
      isCompleted: false,
      recommendedUnitId: null,
    })
    expect(restaurantDetail?.units).toEqual([])

    const hotelDetail = await loadSceneDetailData('hotel')
    expect(hotelDetail).toMatchObject({
      totalUnits: 0,
      completedUnits: 0,
      progressPercent: 0,
      isCompleted: false,
      recommendedUnitId: null,
    })
    expect(hotelDetail?.scene.status).toBe('coming_soon')
    expect(await loadSceneDetailData('unknown-scene')).toBeNull()
  })

  it('首次进入幂等创建进度，步骤推进与模拟作答在刷新重开后恢复', async () => {
    const first = await ensureUnitStarted(COFFEE, UNIT_1, NOW)
    expect(first).toMatchObject({
      id: `${COFFEE}:${UNIT_1}`,
      status: 'in_progress',
      currentStep: 1,
      completedSteps: [],
      attempts: 0,
      bestSimulationScore: null,
      lastSimulationScore: null,
      simulationAnswers: [],
    })
    expect(first.startedAt).toBe(NOW.toISOString())

    const later = new Date(NOW.getTime() + 60_000)
    const second = await ensureUnitStarted(COFFEE, UNIT_1, later)
    expect(second).toEqual(first)
    expect(await db.unitProgress.count()).toBe(1)

    expect((await advanceFromStep(COFFEE, UNIT_1, 1, NOW)).currentStep).toBe(2)
    const back = await moveToPrevStep(COFFEE, UNIT_1, NOW)
    expect(back).toMatchObject({ currentStep: 1, completedSteps: [1] })
    await advanceFromStep(COFFEE, UNIT_1, 1, NOW)
    for (const step of [2, 3]) {
      await advanceFromStep(COFFEE, UNIT_1, step, NOW)
    }
    const atStep5 = await advanceFromStep(COFFEE, UNIT_1, 4, NOW)
    expect(atStep5).toMatchObject({
      status: 'in_progress',
      currentStep: 5,
      completedSteps: [1, 2, 3, 4],
    })
    await expect(advanceFromStep(COFFEE, UNIT_1, 5, NOW)).rejects.toThrow('请先完成当前步骤')

    const unit = requireUnit(COFFEE, UNIT_1)
    const [firstRound] = unit.simulation.rounds
    if (!firstRound) throw new Error('缺少模拟题')
    const firstAnswer = await submitSimulationAnswer(
      COFFEE,
      UNIT_1,
      firstRound.id,
      'A small latte',
      NOW,
    )
    expect(firstAnswer).toMatchObject({
      isCorrect: false,
      attemptCompleted: false,
      percent: null,
    })

    db.close()
    await db.open()
    const stateAfterReload = await loadUnitLearningState(COFFEE, UNIT_1, NOW)
    if (stateAfterReload.status !== 'ready') throw new Error('刷新后学习状态应可用')
    expect(stateAfterReload.data.progress).toMatchObject({
      currentStep: 5,
      completedSteps: [1, 2, 3, 4],
      attempts: 0,
    })
    expect(stateAfterReload.data.simulationAnswers).toEqual([
      { roundId: firstRound.id, answer: 'A small latte', isCorrect: false },
    ])
    expect(await getDailyStats(toLocalDateKey(NOW))).toBeUndefined()

    for (const round of unit.simulation.rounds.slice(1)) {
      const result = await submitSimulationAnswer(
        COFFEE,
        UNIT_1,
        round.id,
        round.question.answer,
        NOW,
      )
      expect(result.isCorrect).toBe(true)
    }
    const afterSimulation = requireProgress(await getUnitProgress(`${COFFEE}:${UNIT_1}`))
    expect(afterSimulation).toMatchObject({
      status: 'in_progress',
      currentStep: 5,
      attempts: 1,
      lastSimulationScore: 67,
      bestSimulationScore: 67,
    })
    expect(afterSimulation.completedSteps).toContain(5)
    expect(afterSimulation.completedSteps).not.toContain(6)
    expect(await getDailyStats(toLocalDateKey(NOW))).toMatchObject({
      simulationTotal: 3,
      simulationCorrect: 2,
      unitsCompleted: 0,
      scenesCompleted: 0,
    })
    expect(canAdvanceFromStep(afterSimulation, 5)).toBe(true)

    const completed = await advanceFromStep(COFFEE, UNIT_1, 5, NOW)
    expect(completed).toMatchObject({
      status: 'completed',
      currentStep: 6,
      completedSteps: [1, 2, 3, 4, 5, 6],
    })
    expect(completed.completedAt).toBe(NOW.toISOString())
    expect(await getDailyStats(toLocalDateKey(NOW))).toMatchObject({
      unitsCompleted: 1,
      scenesCompleted: 0,
      simulationTotal: 3,
      simulationCorrect: 2,
      wordsLearned: 0,
    })

    db.close()
    await db.open()
    const restored = requireProgress(await getUnitProgress(`${COFFEE}:${UNIT_1}`))
    expect(restored).toEqual(completed)
    const detail = await loadSceneDetailData(COFFEE)
    expect(detail?.recommendedUnitId).toBe(UNIT_2)
    expect(detail?.units[0]?.status).toBe('completed')
  })

  it('重做模拟保留最佳成绩与已完成步骤，不重复累计统计或完成计数', async () => {
    await reachSimulation(COFFEE, UNIT_1, NOW)
    const unit = requireUnit(COFFEE, UNIT_1)
    const [firstRound, ...restRounds] = unit.simulation.rounds
    if (!firstRound) throw new Error('缺少模拟题')
    await submitSimulationAnswer(COFFEE, UNIT_1, firstRound.id, 'A small latte', NOW)
    for (const round of restRounds) {
      await submitSimulationAnswer(COFFEE, UNIT_1, round.id, round.question.answer, NOW)
    }
    const firstCompletion = await advanceFromStep(COFFEE, UNIT_1, 5, NOW)
    expect(firstCompletion).toMatchObject({
      status: 'completed',
      currentStep: 6,
      attempts: 1,
      lastSimulationScore: 67,
      bestSimulationScore: 67,
    })
    expect(await getDailyStats(toLocalDateKey(NOW))).toMatchObject({
      unitsCompleted: 1,
      scenesCompleted: 0,
      simulationTotal: 3,
      simulationCorrect: 2,
    })

    const backToSimulation = await moveToPrevStep(COFFEE, UNIT_1, NOW)
    expect(backToSimulation).toMatchObject({ currentStep: 5, status: 'completed' })
    const restarted = await restartSimulation(COFFEE, UNIT_1, NOW)
    expect(restarted).toMatchObject({
      currentStep: 5,
      status: 'completed',
      attempts: 1,
      lastSimulationScore: 67,
      bestSimulationScore: 67,
      simulationAnswers: [],
    })
    expect(restarted.completedSteps).toEqual([1, 2, 3, 4, 5, 6])

    const rounds = unit.simulation.rounds
    for (const round of rounds.slice(0, 2)) {
      await submitSimulationAnswer(COFFEE, UNIT_1, round.id, round.question.answer, NOW)
    }
    expect(await getDailyStats(toLocalDateKey(NOW))).toMatchObject({
      simulationTotal: 3,
      simulationCorrect: 2,
    })
    const lastRound = rounds[2]
    if (!lastRound) throw new Error('缺少第三题')
    await submitSimulationAnswer(COFFEE, UNIT_1, lastRound.id, lastRound.question.answer, NOW)
    const afterSecondAttempt = requireProgress(await getUnitProgress(`${COFFEE}:${UNIT_1}`))
    expect(afterSecondAttempt).toMatchObject({
      attempts: 2,
      lastSimulationScore: 100,
      bestSimulationScore: 100,
      status: 'completed',
    })
    expect(await getDailyStats(toLocalDateKey(NOW))).toMatchObject({
      unitsCompleted: 1,
      scenesCompleted: 0,
      simulationTotal: 6,
      simulationCorrect: 5,
    })

    const secondAdvance = await advanceFromStep(COFFEE, UNIT_1, 5, NOW)
    expect(secondAdvance).toMatchObject({
      status: 'completed',
      currentStep: 6,
      attempts: 2,
      bestSimulationScore: 100,
    })
    expect(secondAdvance.completedAt).toBe(firstCompletion.completedAt)
    expect(await getDailyStats(toLocalDateKey(NOW))).toMatchObject({
      unitsCompleted: 1,
      scenesCompleted: 0,
    })

    await moveToPrevStep(COFFEE, UNIT_1, NOW)
    await restartSimulation(COFFEE, UNIT_1, NOW)
    for (const round of rounds) {
      await submitSimulationAnswer(COFFEE, UNIT_1, round.id, '__wrong__', NOW)
    }
    const afterWorseAttempt = requireProgress(await getUnitProgress(`${COFFEE}:${UNIT_1}`))
    expect(afterWorseAttempt).toMatchObject({
      attempts: 3,
      lastSimulationScore: 0,
      bestSimulationScore: 100,
    })
    expect(await getDailyStats(toLocalDateKey(NOW))).toMatchObject({
      unitsCompleted: 1,
      scenesCompleted: 0,
      simulationTotal: 9,
      simulationCorrect: 5,
    })
    await advanceFromStep(COFFEE, UNIT_1, 5, NOW)
    expect(await getDailyStats(toLocalDateKey(NOW))).toMatchObject({
      unitsCompleted: 1,
      scenesCompleted: 0,
    })
  })

  it('完成咖啡店全部单元后按首次完成累计每日与场景统计，推荐不再指向精编场景', async () => {
    for (const [index, unitId] of COFFEE_UNIT_IDS.entries()) {
      await completeUnitById(COFFEE, unitId, NOW)
      expect(await getDailyStats(toLocalDateKey(NOW))).toMatchObject({
        unitsCompleted: index + 1,
        scenesCompleted: index === COFFEE_UNIT_IDS.length - 1 ? 1 : 0,
        simulationTotal: (index + 1) * 3,
        simulationCorrect: (index + 1) * 3,
      })
    }

    const map = await loadSceneMapData()
    const coffeeNode = map.regions
      .flatMap((region) => region.nodes)
      .find((node) => node.scene.id === COFFEE)
    expect(coffeeNode).toMatchObject({
      status: 'completed',
      completedUnits: 6,
      progressPercent: 100,
      isRecommended: false,
    })
    expect(map.recommendedSceneId).toBeNull()
    expect(map.summary).toMatchObject({
      completedScenes: 1,
      completedUnits: 6,
      totalUnits: 6,
      inProgressScenes: 0,
    })

    const detail = await loadSceneDetailData(COFFEE)
    expect(detail).toMatchObject({
      completedUnits: 6,
      progressPercent: 100,
      isCompleted: true,
      recommendedUnitId: null,
      wordCount: 10,
    })
    expect(detail?.units.every((item) => item.status === 'completed' && !item.isRecommended)).toBe(
      true,
    )

    const lastUnitId = COFFEE_UNIT_IDS[COFFEE_UNIT_IDS.length - 1]
    if (!lastUnitId) throw new Error('缺少最后一个单元')
    await moveToPrevStep(COFFEE, lastUnitId, NOW)
    await advanceFromStep(COFFEE, lastUnitId, 5, NOW)
    expect(await getDailyStats(toLocalDateKey(NOW))).toMatchObject({
      unitsCompleted: 6,
      scenesCompleted: 1,
      simulationTotal: 18,
      simulationCorrect: 18,
    })
  })

  it('步骤 2 收藏单词只保留一条进度记录，首次收藏计入今日新词，取消收藏保留记录', async () => {
    await ensureUnitStarted(COFFEE, UNIT_1, NOW)
    await advanceFromStep(COFFEE, UNIT_1, 1, NOW)

    const favorited = await setWordFavorite('order', true, NOW)
    expect(favorited).toMatchObject({ wordId: 'order', phase: 'learning', isFavorite: true })
    await setWordFavorite('order', true, NOW)
    expect(await db.wordProgress.count()).toBe(1)
    expect((await getDailyStats(toLocalDateKey(NOW)))?.wordsLearned).toBe(1)

    const state = await loadUnitLearningState(COFFEE, UNIT_1, NOW)
    if (state.status !== 'ready') throw new Error('学习状态应可用')
    expect(
      state.data.words.map((word) => [word.wordId, word.isFavorite, word.displayStatus]),
    ).toEqual([
      ['order', true, 'learning'],
      ['menu', false, 'new'],
      ['snack', false, 'new'],
    ])
    expect(state.data.summary.learningWords.map((word) => word.wordId)).toEqual(['order'])
    expect(state.data.summary.newWords.map((word) => word.wordId)).toEqual(['menu', 'snack'])
    expect(state.data.summary.masteredWords).toEqual([])
    expect(state.data.summary.dueWords).toEqual([])
    expect(state.data.summary.simulationPercent).toBeNull()
    expect(state.data.summary.sceneCompletedUnits).toBe(0)

    await setWordFavorite('ingredient', true, NOW)
    expect(await db.wordProgress.where('wordId').equals('ingredient').count()).toBe(1)
    const sharedStates = [
      await loadUnitLearningState(COFFEE, UNIT_2, NOW),
      await loadUnitLearningState(COFFEE, UNIT_3, NOW),
    ]
    for (const shared of sharedStates) {
      if (shared.status !== 'ready') throw new Error('学习状态应可用')
      const ingredient = shared.data.words.find((word) => word.wordId === 'ingredient')
      expect(ingredient).toMatchObject({ isFavorite: true, displayStatus: 'learning' })
      expect(ingredient?.progress?.wordId).toBe('ingredient')
    }
    expect(await db.wordProgress.count()).toBe(2)
    expect((await getDailyStats(toLocalDateKey(NOW)))?.wordsLearned).toBe(2)

    const unfavorited = await setWordFavorite('order', false, NOW)
    expect(unfavorited).toMatchObject({ wordId: 'order', isFavorite: false })
    expect(await getWordProgress('order')).toBeDefined()
    expect((await getDailyStats(toLocalDateKey(NOW)))?.wordsLearned).toBe(2)
    const afterUnfavorite = await loadUnitLearningState(COFFEE, UNIT_1, NOW)
    if (afterUnfavorite.status !== 'ready') throw new Error('学习状态应可用')
    const orderView = afterUnfavorite.data.words.find((word) => word.wordId === 'order')
    expect(orderView).toMatchObject({ isFavorite: false, displayStatus: 'learning' })
    expect(orderView?.progress?.isFavorite).toBe(false)
  })

  it('学习总结读取真实单词进度：已掌握包含基本掌握与已掌握，到期单词独立为待复习', async () => {
    await ensureUnitStarted(COFFEE, UNIT_1, NOW)
    await setWordFavorite('order', true, EARLIER)
    await setWordPhase('menu', 'familiar', NOW)
    await setWordPhase('snack', 'mastered', NOW)

    const state = await loadUnitLearningState(COFFEE, UNIT_1, NOW)
    if (state.status !== 'ready') throw new Error('学习状态应可用')
    expect(state.data.words.map((word) => [word.wordId, word.displayStatus])).toEqual([
      ['order', 'due'],
      ['menu', 'familiar'],
      ['snack', 'mastered'],
    ])
    expect(state.data.summary.masteredWords.map((word) => word.wordId)).toEqual(['menu', 'snack'])
    expect(state.data.summary.dueWords.map((word) => word.wordId)).toEqual(['order'])
    expect(state.data.summary.learningWords).toEqual([])
    expect(state.data.summary.newWords).toEqual([])
    expect(state.data.summary.simulationPercent).toBeNull()
    expect((await getDailyStats(toLocalDateKey(EARLIER)))?.wordsLearned).toBe(1)
    expect((await getDailyStats(toLocalDateKey(NOW)))?.wordsLearned).toBe(2)
  })

  it('旧版单元进度缺少新字段时读取自动补全，且不覆盖已有进度', async () => {
    const startedAt = new Date(NOW.getTime() - DAY_MS).toISOString()
    const legacy = {
      id: `${COFFEE}:${UNIT_1}`,
      sceneId: COFFEE,
      unitId: UNIT_1,
      status: 'in_progress',
      currentStep: 3,
      completedSteps: [3, 1, 3, 9, 0],
      bestSimulationScore: 50,
      lastSimulationScore: 50,
      attempts: 1,
      startedAt,
      updatedAt: startedAt,
    }
    await db.unitProgress.put(legacy as unknown as UnitProgress)
    const normalized = requireProgress(await getUnitProgress(`${COFFEE}:${UNIT_1}`))
    expect(normalized.completedSteps).toEqual([1, 3])
    expect(normalized.simulationAnswers).toEqual([])
    expect(normalized).toMatchObject({
      currentStep: 3,
      status: 'in_progress',
      attempts: 1,
      bestSimulationScore: 50,
      startedAt,
    })

    const ensured = await ensureUnitStarted(COFFEE, UNIT_1, NOW)
    expect(ensured).toEqual(normalized)
    expect((await getUnitProgress(`${COFFEE}:${UNIT_1}`))?.currentStep).toBe(3)

    const legacyWithoutFields = {
      id: `${COFFEE}:${UNIT_2}`,
      sceneId: COFFEE,
      unitId: UNIT_2,
      status: 'in_progress',
      currentStep: 2,
      bestSimulationScore: null,
      lastSimulationScore: null,
      attempts: 0,
      startedAt,
      updatedAt: startedAt,
    }
    await db.unitProgress.put(legacyWithoutFields as unknown as UnitProgress)
    const normalizedMissing = requireProgress(await getUnitProgress(`${COFFEE}:${UNIT_2}`))
    expect(normalizedMissing).toMatchObject({
      currentStep: 2,
      completedSteps: [],
      simulationAnswers: [],
    })
  })

  it('不存在的场景单元返回 not-found，创建进度时报错', async () => {
    expect(await loadUnitLearningState(COFFEE, 'unknown-unit', NOW)).toEqual({
      status: 'not-found',
    })
    expect(await loadUnitLearningState('restaurant', UNIT_1, NOW)).toEqual({
      status: 'not-found',
    })
    await expect(ensureUnitStarted(COFFEE, 'unknown-unit', NOW)).rejects.toThrow('场景单元不存在')
    await expect(advanceFromStep('unknown-scene', UNIT_1, 1, NOW)).rejects.toThrow('场景单元不存在')
  })
})
