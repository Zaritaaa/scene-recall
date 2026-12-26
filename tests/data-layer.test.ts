import 'fake-indexeddb/auto'
import { afterAll, beforeEach, describe, expect, it } from 'vitest'
import { getDataAccess } from '@/data'
import {
  createDefaultProfile,
  getUnitProgressId,
  GUEST_PROFILE_ID,
  type DataAccess,
} from '@/data/contracts'
import { db } from '@/data/db/database'
import { createWordProgress } from '@/services/vocabulary'
import type {
  SimulationAttempt,
  StudySessionInput,
  UnitProgress,
  UserWordProgress,
} from '@/types/progress'

const sourceFiles = import.meta.glob('/src/**/*.{ts,tsx}', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

const NOW = new Date(2026, 11, 26, 9, 0, 0)
const NOW_ISO = NOW.toISOString()
const DATE_KEY = '2026-12-26'
const COFFEE_SCENE_ID = 'coffee-shop'
const FIRST_UNIT_ID = 'coffee-shop-placing-an-order'
const SECOND_UNIT_ID = 'coffee-shop-choosing-milk'

function requireId(id: number | undefined, label = '记录'): number {
  if (id === undefined) throw new Error(`${label}缺少自增 id`)
  return id
}

function makeUnitProgress(overrides: Partial<UnitProgress> = {}): UnitProgress {
  return {
    id: getUnitProgressId(COFFEE_SCENE_ID, FIRST_UNIT_ID),
    sceneId: COFFEE_SCENE_ID,
    unitId: FIRST_UNIT_ID,
    status: 'in_progress',
    currentStep: 1,
    completedSteps: [1],
    bestSimulationScore: null,
    lastSimulationScore: null,
    attempts: 0,
    startedAt: NOW_ISO,
    updatedAt: NOW_ISO,
    ...overrides,
  }
}

function makeSessionInput(overrides: Partial<StudySessionInput> = {}): StudySessionInput {
  return {
    type: 'vocabulary',
    startedAt: '2026-12-25T08:00:00.000Z',
    endedAt: '2026-12-25T08:10:00.000Z',
    effectiveSeconds: 120,
    wordsLearned: 3,
    wordsReviewed: 0,
    simulationCorrect: 0,
    simulationTotal: 0,
    ...overrides,
  }
}

describe('统一数据访问层与用户学习数据', () => {
  const access: DataAccess = getDataAccess()

  beforeEach(async () => {
    if (!db.isOpen()) await db.open()
    await Promise.all(db.tables.map((table) => table.clear()))
  })

  afterAll(async () => {
    db.close()
    await db.delete()
  })

  describe('架构守卫', () => {
    it('页面、功能组件、hooks 与 services 不直接访问数据库、仓储、内容注册表或 LocalStorage', () => {
      const entries = Object.entries(sourceFiles)
      expect(entries.length).toBeGreaterThan(0)

      const nonDataPath = /^\/src\/(pages|features|hooks|services)\//
      const forbiddenPattern = /data\/(?:db|repositories)\/|data\/content\/registry/
      const violations = entries
        .filter(([path, source]) => nonDataPath.test(path) && forbiddenPattern.test(source))
        .map(([path]) => path)
      expect(violations).toEqual([])

      const storageViolations = entries
        .filter(([, source]) => /\b(?:localStorage|sessionStorage)\b/.test(source))
        .map(([path]) => path)
      expect(storageViolations).toEqual([])
    })

    it('页面与服务统一通过 getDataAccess 获取内容与用户数据接口', () => {
      expect(access).toBe(getDataAccess())
      expect(Object.keys(access).sort()).toEqual(['content', 'user'])
      expect(Object.keys(access.content).sort()).toEqual([
        'exercises',
        'phrases',
        'scenarioUnits',
        'scenarioWords',
        'scenarios',
        'sentences',
        'wordbookWords',
        'wordbooks',
        'words',
      ])
      expect(Object.keys(access.user).sort()).toEqual([
        'dailyStats',
        'hasLearningRecords',
        'profile',
        'reviewLogs',
        'simulationAttempts',
        'studySessions',
        'userScenarios',
        'userWords',
      ])
    })
  })

  describe('基础内容实体（只读，来自静态内容源）', () => {
    it('提供 12 个实体映射所需的全部基础内容与派生关联', async () => {
      const { content } = access
      const [
        words,
        wordbooks,
        wordbookWords,
        scenarios,
        scenarioWords,
        coffeeUnits,
        phrases,
        sentences,
        exercises,
      ] = await Promise.all([
        content.words.list(),
        content.wordbooks.list(),
        content.wordbookWords.list(),
        content.scenarios.list(),
        content.scenarioWords.list(),
        content.scenarioUnits.listByScene(COFFEE_SCENE_ID),
        content.phrases.list(),
        content.sentences.list(),
        content.exercises.list(),
      ])

      expect(words).toHaveLength(84)
      expect(wordbooks).toHaveLength(3)
      expect(wordbookWords).toHaveLength(90)
      expect(scenarios).toHaveLength(15)
      expect(scenarios.filter((scene) => scene.status === 'available')).toHaveLength(3)
      expect(scenarioWords).toHaveLength(43)
      expect(coffeeUnits).toHaveLength(6)
      expect(phrases).toHaveLength(18)
      expect(sentences).toHaveLength(18)
      expect(exercises).toHaveLength(18)
    })

    it('词书与单词关联保持顺序，同一单词可关联多本词书', async () => {
      const { content } = access
      const cet4Words = await content.wordbookWords.listByWordbook('cet4')
      expect(cet4Words).toHaveLength(30)
      expect(cet4Words.map((item) => item.order)).toEqual(
        Array.from({ length: 30 }, (_, index) => index + 1),
      )

      const accommodationBooks = await content.wordbookWords.listByWord('accommodation')
      expect(accommodationBooks.map((item) => item.wordbookId).sort()).toEqual(['cet6', 'ielts'])

      const ids = await content.words.getByIds(['menu', 'not-a-word', 'order'])
      expect(ids.map((word) => word.id)).toEqual(['menu', 'order'])
      expect(await content.words.getById('not-a-word')).toBeUndefined()
    })

    it('同一个单词可以关联多个场景', async () => {
      const { content } = access
      const menuScenes = await content.scenarioWords.listByWord('menu')
      expect(menuScenes.map((item) => item.sceneId).sort()).toEqual(['coffee-shop', 'restaurant'])

      const coffeeWords = await content.scenarioWords.listByScene(COFFEE_SCENE_ID)
      const restaurantWords = await content.scenarioWords.listByScene('restaurant')
      const airportWords = await content.scenarioWords.listByScene('airport')
      expect(coffeeWords).toHaveLength(10)
      expect(restaurantWords).toHaveLength(17)
      expect(airportWords).toHaveLength(16)
    })

    it('短语、句子与模拟题按单元派生且 id 稳定，模拟题 id 全局唯一', async () => {
      const { content } = access
      const unitPhrases = await content.phrases.listByUnit(COFFEE_SCENE_ID, FIRST_UNIT_ID)
      expect(unitPhrases).toHaveLength(3)
      expect(unitPhrases.map((phrase) => phrase.order)).toEqual([1, 2, 3])
      expect(unitPhrases[0]?.id).toBe(`${FIRST_UNIT_ID}:phrase-1`)

      const unitSentences = await content.sentences.listByUnit(COFFEE_SCENE_ID, FIRST_UNIT_ID)
      expect(unitSentences).toHaveLength(3)
      expect(unitSentences[0]?.id).toBe(`${FIRST_UNIT_ID}:sentence-1`)

      const unitExercises = await content.exercises.listByUnit(COFFEE_SCENE_ID, FIRST_UNIT_ID)
      expect(unitExercises).toHaveLength(3)
      expect(unitExercises.map((exercise) => exercise.order)).toEqual([1, 2, 3])
      expect(unitExercises.every((exercise) => exercise.sceneId === COFFEE_SCENE_ID)).toBe(true)

      const allExercises = await content.exercises.list()
      expect(new Set(allExercises.map((exercise) => exercise.id)).size).toBe(allExercises.length)

      // 跨场景 / 不存在单元的校验：必须属于传入场景
      expect(await content.phrases.listByUnit('restaurant', FIRST_UNIT_ID)).toEqual([])
      expect(await content.sentences.listByUnit(COFFEE_SCENE_ID, 'missing-unit')).toEqual([])
      expect(await content.exercises.listByUnit('missing-scene', FIRST_UNIT_ID)).toEqual([])
    })

    it('场景查询按传入顺序返回并支持分类名称', async () => {
      const { content } = access
      const scenes = await content.scenarios.getByIds(['airport', 'missing', 'coffee-shop'])
      expect(scenes.map((scene) => scene.id)).toEqual(['airport', 'coffee-shop'])

      const availableScenes = await content.scenarios.listAvailable()
      expect(availableScenes.map((scene) => scene.id)).toEqual([
        'coffee-shop',
        'restaurant',
        'airport',
      ])
      expect(await content.scenarios.listCategories()).toHaveLength(5)

      const coffee = await content.scenarios.getById(COFFEE_SCENE_ID)
      if (!coffee) throw new Error('测试内容缺少咖啡店场景')
      expect(await content.scenarios.getCategoryName(coffee.categoryId)).toBe('生活服务')
      expect(await content.scenarioUnits.listByScene('restaurant')).toEqual([])
      expect(await content.scenarioUnits.get(COFFEE_SCENE_ID, FIRST_UNIT_ID)).toMatchObject({
        id: FIRST_UNIT_ID,
        sceneId: COFFEE_SCENE_ID,
      })
    })
  })

  describe('用户学习数据（CRUD 与唯一性约束）', () => {
    it('用户档案支持默认值、局部修改与完成引导', async () => {
      const { user } = access
      expect(await user.profile.get()).toBeUndefined()

      const defaults = createDefaultProfile(NOW)
      expect(defaults.id).toBe(GUEST_PROFILE_ID)
      expect(defaults.dailyNewWordGoal).toBe(20)
      expect(defaults.dailyMinutesGoal).toBe(15)

      const saved = await user.profile.savePatch({
        learningGoals: ['daily'],
        dailyMinutesGoal: 30,
      })
      expect(saved.id).toBe(GUEST_PROFILE_ID)
      expect(saved.dailyMinutesGoal).toBe(30)
      expect(saved.dailyNewWordGoal).toBe(20)
      expect((await user.profile.get())?.learningGoals).toEqual(['daily'])

      const onboarded = await user.profile.completeOnboarding({
        learningGoals: ['cet4'],
        englishLevel: 'cet4',
        activeWordbookId: 'cet4',
      })
      expect(onboarded.onboardingCompleted).toBe(true)
      expect(onboarded.activeWordbookId).toBe('cet4')
      expect((await user.profile.get())?.englishLevel).toBe('cet4')
    })

    it('同一单词多次保存（含多场景关联）只保留一条 UserWords 记录', async () => {
      const { content, user } = access
      const scenes = await content.scenarioWords.listByWord('menu')
      expect(scenes.length).toBeGreaterThan(1)

      const initial: UserWordProgress = createWordProgress('menu', 'learning', NOW)
      await user.userWords.save(initial, { countNewWordDateKey: DATE_KEY })
      await user.userWords.save({
        ...initial,
        phase: 'familiar',
        isFavorite: true,
        favoritedAt: NOW_ISO,
        lastStudiedAt: NOW_ISO,
      })

      const list = await user.userWords.list()
      expect(list.filter((item) => item.wordId === 'menu')).toHaveLength(1)
      expect(list[0]).toMatchObject({ wordId: 'menu', phase: 'familiar', isFavorite: true })
      expect((await user.userWords.getById('menu'))?.phase).toBe('familiar')
      expect((await user.userWords.listFavorites()).map((item) => item.wordId)).toEqual(['menu'])
      expect(
        (await user.userWords.listByIds(['menu', 'missing'])).map((item) => item.wordId),
      ).toEqual(['menu'])
      expect((await user.dailyStats.get(DATE_KEY))?.wordsLearned).toBe(1)
      expect(await user.userWords.countDue(NOW)).toBe(0)

      // 删除单词记录不回滚历史每日统计
      await user.userWords.delete('menu')
      expect(await user.userWords.getById('menu')).toBeUndefined()
      expect((await user.dailyStats.get(DATE_KEY))?.wordsLearned).toBe(1)
    })

    it('UserScenarios 沿用单元级记录：ensure 幂等、保存、查询、删除不回滚历史统计', async () => {
      const { user } = access
      const ensured = await user.userScenarios.ensure(makeUnitProgress())
      expect(ensured.id).toBe(`${COFFEE_SCENE_ID}:${FIRST_UNIT_ID}`)

      const ensuredAgain = await user.userScenarios.ensure(
        makeUnitProgress({ currentStep: 4, completedSteps: [1, 2, 3, 4] }),
      )
      expect(ensuredAgain.currentStep).toBe(1)

      await user.userScenarios.ensure(
        makeUnitProgress({
          id: getUnitProgressId(COFFEE_SCENE_ID, SECOND_UNIT_ID),
          unitId: SECOND_UNIT_ID,
        }),
      )
      expect((await user.userScenarios.listByScene(COFFEE_SCENE_ID)).length).toBe(2)
      expect(await user.userScenarios.listByScene('restaurant')).toEqual([])
      expect((await user.userScenarios.list()).length).toBe(2)

      const completed = makeUnitProgress({
        status: 'completed',
        currentStep: 6,
        completedSteps: [1, 2, 3, 4, 5, 6],
        completedAt: NOW_ISO,
      })
      await user.userScenarios.save(completed, {
        unitCompletion: { dateKey: DATE_KEY, sceneUnitIds: [FIRST_UNIT_ID, SECOND_UNIT_ID] },
      })
      await user.userScenarios.save(completed, {
        unitCompletion: { dateKey: DATE_KEY, sceneUnitIds: [FIRST_UNIT_ID, SECOND_UNIT_ID] },
      })
      let stats = await user.dailyStats.get(DATE_KEY)
      expect(stats?.unitsCompleted).toBe(1)
      expect(stats?.scenesCompleted).toBe(0)

      await user.userScenarios.deleteById(`${COFFEE_SCENE_ID}:${FIRST_UNIT_ID}`)
      expect(await user.userScenarios.getByUnit(COFFEE_SCENE_ID, FIRST_UNIT_ID)).toBeUndefined()
      expect((await user.userScenarios.list()).length).toBe(1)
      stats = await user.dailyStats.get(DATE_KEY)
      expect(stats?.unitsCompleted).toBe(1)
    })

    it('StudySessions 支持新增、读取、按时间筛选、修改与删除', async () => {
      const { user } = access
      const first = await user.studySessions.create(makeSessionInput())
      const firstId = requireId(first.id)
      const second = await user.studySessions.create(
        makeSessionInput({
          type: 'review',
          startedAt: '2026-12-26T09:00:00.000Z',
          endedAt: '2026-12-26T09:05:00.000Z',
          effectiveSeconds: 45,
          wordsLearned: 0,
          wordsReviewed: 4,
        }),
      )
      const secondId = requireId(second.id)
      expect(firstId).not.toBe(secondId)

      expect((await user.studySessions.list()).map((session) => session.id)).toEqual([
        firstId,
        secondId,
      ])
      expect((await user.studySessions.getById(firstId))?.effectiveSeconds).toBe(120)
      expect(await user.studySessions.getById(999999)).toBeUndefined()

      const inRange = await user.studySessions.listByRange(
        '2026-12-25T00:00:00.000Z',
        '2026-12-25T23:59:59.999Z',
      )
      expect(inRange.map((session) => session.id)).toEqual([firstId])
      expect(
        await user.studySessions.listByRange(
          '2026-12-27T00:00:00.000Z',
          '2026-12-26T00:00:00.000Z',
        ),
      ).toEqual([])

      const updated = await user.studySessions.update(firstId, {
        effectiveSeconds: 180,
        wordsLearned: 5,
      })
      expect(updated).toMatchObject({ effectiveSeconds: 180, wordsLearned: 5, type: 'vocabulary' })

      await user.studySessions.delete(secondId)
      expect((await user.studySessions.list()).map((session) => session.id)).toEqual([firstId])
    })

    it('有效学习时长在同一事务内累加到会话与按日期归属的每日统计', async () => {
      const { user } = access
      await db.dailyStats.put({
        date: '2026-12-26',
        effectiveSeconds: 0,
        wordsLearned: 2,
        wordsReviewed: 1,
        unitsCompleted: 0,
        scenesCompleted: 0,
        simulationCorrect: 0,
        simulationTotal: 0,
      })

      const created = await user.studySessions.addEffectiveTime({
        session: makeSessionInput({ startedAt: '2026-12-25T23:59:50.000Z' }),
        deltasByDate: { '2026-12-25': 30, '2026-12-26': 45 },
        at: '2026-12-26T00:00:10.000Z',
      })
      const sessionId = requireId(created.id)
      expect(created.effectiveSeconds).toBe(75)
      expect(created.endedAt).toBe('2026-12-26T00:00:10.000Z')
      expect(await user.dailyStats.get('2026-12-25')).toMatchObject({ effectiveSeconds: 30 })
      expect(await user.dailyStats.get('2026-12-26')).toMatchObject({
        effectiveSeconds: 45,
        wordsLearned: 2,
        wordsReviewed: 1,
      })

      const updated = await user.studySessions.addEffectiveTime({
        sessionId,
        deltasByDate: { '2026-12-26': 15 },
        at: '2026-12-26T00:00:15.000Z',
      })
      expect(updated.effectiveSeconds).toBe(90)
      expect(updated.endedAt).toBe('2026-12-26T00:00:15.000Z')
      expect((await user.dailyStats.get('2026-12-26'))?.effectiveSeconds).toBe(60)
      expect((await user.dailyStats.get('2026-12-25'))?.effectiveSeconds).toBe(30)

      const statsList = await user.dailyStats.list()
      expect(statsList.map((stats) => stats.date)).toEqual(['2026-12-25', '2026-12-26'])
      expect(
        (await user.dailyStats.listByRange('2026-12-26', '2026-12-26')).map((stats) => stats.date),
      ).toEqual(['2026-12-26'])
      expect(await user.dailyStats.listByRange('2026-12-27', '2026-12-25')).toEqual([])
    })

    it('复习结果、模拟记录与学习痕迹查询通过统一接口可用', async () => {
      const { user } = access
      expect(await user.hasLearningRecords()).toBe(false)

      const wordProgress = createWordProgress('menu', 'learning', NOW)
      await user.reviewLogs.saveResult(
        { ...wordProgress, lastReviewedAt: NOW_ISO, correctCount: 1 },
        {
          wordId: 'menu',
          reviewedAt: NOW_ISO,
          result: 'good',
          source: 'review',
          previousIntervalDays: 1,
          nextIntervalDays: 2,
          nextReviewAt: new Date(NOW.getTime() + 2 * 86_400_000).toISOString(),
        },
        DATE_KEY,
      )
      expect(await user.userWords.getById('menu')).toMatchObject({ correctCount: 1 })
      expect(await user.reviewLogs.count()).toBe(1)
      expect((await user.reviewLogs.listByWordId('menu')).map((log) => log.result)).toEqual([
        'good',
      ])
      expect((await user.dailyStats.get(DATE_KEY))?.wordsReviewed).toBe(1)

      const draft: Omit<SimulationAttempt, 'id'> = {
        sceneId: COFFEE_SCENE_ID,
        unitId: FIRST_UNIT_ID,
        status: 'in_progress',
        answers: [],
        totalQuestions: 3,
        correctCount: 0,
        wrongCount: 0,
        accuracy: 0,
        involvedWordIds: ['order', 'menu'],
        startedAt: NOW_ISO,
        updatedAt: NOW_ISO,
        durationSeconds: 0,
      }
      const started = await user.simulationAttempts.startDraft(draft)
      const attemptId = requireId(started.id)
      expect((await user.simulationAttempts.getActive(COFFEE_SCENE_ID, FIRST_UNIT_ID))?.id).toBe(
        attemptId,
      )
      expect(await user.simulationAttempts.listByUnit(COFFEE_SCENE_ID, FIRST_UNIT_ID)).toHaveLength(
        1,
      )

      const timed = await user.simulationAttempts.updateActiveDuration(attemptId, 42, NOW)
      expect(timed?.durationSeconds).toBe(42)

      const completed: SimulationAttempt = {
        ...started,
        status: 'completed',
        totalQuestions: 3,
        correctCount: 2,
        wrongCount: 1,
        accuracy: 67,
        durationSeconds: 42,
        completedAt: NOW_ISO,
        updatedAt: NOW_ISO,
      }
      await user.simulationAttempts.save(completed, {
        simulationSummary: { dateKey: DATE_KEY, correct: 2, total: 3 },
      })
      expect(
        await user.simulationAttempts.getActive(COFFEE_SCENE_ID, FIRST_UNIT_ID),
      ).toBeUndefined()
      expect(
        (await user.simulationAttempts.getLatestCompleted(COFFEE_SCENE_ID, FIRST_UNIT_ID))?.id,
      ).toBe(attemptId)
      expect(await user.simulationAttempts.getById(attemptId)).toMatchObject({ accuracy: 67 })
      expect(await user.dailyStats.get(DATE_KEY)).toMatchObject({
        simulationCorrect: 2,
        simulationTotal: 3,
      })

      await user.simulationAttempts.deleteById(attemptId)
      expect(await user.simulationAttempts.getById(attemptId)).toBeUndefined()
      expect(await user.hasLearningRecords()).toBe(true)
    })
  })

  describe('刷新后恢复学习记录', () => {
    it('关闭并重新打开数据库后，用户学习数据仍然保留', async () => {
      const { user } = access
      await user.profile.savePatch({ dailyMinutesGoal: 35 })
      await user.userWords.save(createWordProgress('menu', 'learning', NOW), {
        countNewWordDateKey: DATE_KEY,
      })
      await user.userScenarios.ensure(makeUnitProgress())
      const session = await user.studySessions.addEffectiveTime({
        session: makeSessionInput(),
        deltasByDate: { [DATE_KEY]: 30 },
        at: NOW_ISO,
      })
      const sessionId = requireId(session.id)

      db.close()
      await db.open()

      expect((await user.profile.get())?.dailyMinutesGoal).toBe(35)
      expect((await user.userWords.getById('menu'))?.wordId).toBe('menu')
      expect(await user.userScenarios.getByUnit(COFFEE_SCENE_ID, FIRST_UNIT_ID)).toBeDefined()
      expect(await user.studySessions.getById(sessionId)).toMatchObject({ effectiveSeconds: 30 })
      expect((await user.dailyStats.get(DATE_KEY))?.effectiveSeconds).toBe(30)
      expect((await user.dailyStats.get(DATE_KEY))?.wordsLearned).toBe(1)
    })

    it('数据库连接被关闭后，再次读取会自动重新打开并返回原数据', async () => {
      const { user } = access
      await user.profile.savePatch({ dailyMinutesGoal: 45 })
      await user.userWords.save(createWordProgress('menu', 'learning', NOW), {
        countNewWordDateKey: DATE_KEY,
      })

      db.close()

      expect((await user.profile.get())?.dailyMinutesGoal).toBe(45)
      expect(await user.userWords.getById('menu')).toMatchObject({ wordId: 'menu' })
      expect(db.isOpen()).toBe(true)
    })
  })
})
