import 'fake-indexeddb/auto'
import { afterAll, beforeEach, describe, expect, it } from 'vitest'
import { getDataAccess } from '@/data'
import { getUnitProgressId } from '@/data/contracts'
import { db } from '@/data/db/database'
import {
  buildRecentDays,
  buildSceneCompletionSummary,
  calculateLearningStreak,
  formatEffectiveDuration,
  hasLearningActivity,
  loadMyLearningData,
} from '@/services/my-learning'
import { toLocalDateKey } from '@/services/stats'
import {
  createStudySession,
  deleteStudySession,
  getStudySession,
  listStudySessions,
  listStudySessionsByRange,
  persistEffectiveStudyTime,
  updateStudySession,
} from '@/services/study-session'
import { createWordProgress } from '@/services/vocabulary'
import type { Scene } from '@/types/content'
import type { DailyStats, StudySessionInput, UnitProgress } from '@/types/progress'

const NOW = new Date(2026, 11, 26, 10, 0, 0)
const NOW_ISO = NOW.toISOString()
const TODAY_KEY = '2026-12-26'

function makeStats(date: string, overrides: Partial<DailyStats> = {}): DailyStats {
  return {
    date,
    effectiveSeconds: 0,
    wordsLearned: 0,
    wordsReviewed: 0,
    unitsCompleted: 0,
    scenesCompleted: 0,
    simulationCorrect: 0,
    simulationTotal: 0,
    ...overrides,
  }
}

function makeScene(overrides: Partial<Scene> & Pick<Scene, 'id' | 'unitIds'>): Scene {
  return {
    categoryId: 'life-services',
    name: overrides.id,
    nameZh: overrides.id,
    description: '测试场景',
    order: 1,
    status: 'available',
    ...overrides,
  }
}

function makeUnitProgress(
  sceneId: string,
  unitId: string,
  overrides: Partial<UnitProgress> = {},
): UnitProgress {
  return {
    id: getUnitProgressId(sceneId, unitId),
    sceneId,
    unitId,
    status: 'completed',
    currentStep: 6,
    completedSteps: [1, 2, 3, 4, 5, 6],
    bestSimulationScore: 100,
    lastSimulationScore: 100,
    attempts: 1,
    startedAt: NOW_ISO,
    completedAt: NOW_ISO,
    updatedAt: NOW_ISO,
    ...overrides,
  }
}

function makeSessionInput(overrides: Partial<StudySessionInput> = {}): StudySessionInput {
  return {
    type: 'vocabulary',
    startedAt: '2026-12-25T23:59:50.000Z',
    endedAt: '2026-12-25T23:59:50.000Z',
    effectiveSeconds: 0,
    wordsLearned: 0,
    wordsReviewed: 0,
    simulationCorrect: 0,
    simulationTotal: 0,
    ...overrides,
  }
}

describe('有效学习时长持久化与 StudySessions 服务', () => {
  beforeEach(async () => {
    if (!db.isOpen()) await db.open()
    await Promise.all(db.tables.map((table) => table.clear()))
  })

  afterAll(async () => {
    db.close()
    await db.delete()
  })

  it('首次保存才创建会话，并与按日期归属的每日统计在同一事务内累计', async () => {
    const first = await persistEffectiveStudyTime({
      session: makeSessionInput({
        sceneId: 'coffee-shop',
        unitId: 'coffee-shop-placing-an-order',
      }),
      secondsByDate: { '2026-12-25': 20, '2026-12-26': 40 },
      now: new Date('2026-12-26T00:00:10.000Z'),
    })

    expect(first.addedSeconds).toBe(60)
    expect(first.session).toMatchObject({
      type: 'vocabulary',
      startedAt: '2026-12-25T23:59:50.000Z',
      endedAt: '2026-12-26T00:00:10.000Z',
      effectiveSeconds: 60,
      sceneId: 'coffee-shop',
      unitId: 'coffee-shop-placing-an-order',
    })
    expect(typeof first.session.id).toBe('number')
    expect((await db.dailyStats.get('2026-12-25'))?.effectiveSeconds).toBe(20)
    expect((await db.dailyStats.get('2026-12-26'))?.effectiveSeconds).toBe(40)

    const next = await persistEffectiveStudyTime({
      sessionId: first.session.id,
      secondsByDate: { '2026-12-26': 30 },
      now: new Date('2026-12-26T00:01:00.000Z'),
    })
    expect(next.addedSeconds).toBe(30)
    expect(next.session.effectiveSeconds).toBe(90)
    expect(next.session.endedAt).toBe('2026-12-26T00:01:00.000Z')
    expect(next.session.startedAt).toBe('2026-12-25T23:59:50.000Z')
    expect(await listStudySessions()).toHaveLength(1)
    expect((await db.dailyStats.get('2026-12-25'))?.effectiveSeconds).toBe(20)
    expect((await db.dailyStats.get('2026-12-26'))?.effectiveSeconds).toBe(70)
  })

  it('没有有效整秒时不创建空会话', async () => {
    await expect(
      persistEffectiveStudyTime({
        session: makeSessionInput(),
        secondsByDate: {},
        now: new Date('2026-12-26T00:00:10.000Z'),
      }),
    ).rejects.toThrow('没有可保存的有效学习时长')

    await expect(
      persistEffectiveStudyTime({
        session: makeSessionInput(),
        secondsByDate: { '2026-12-26': 0, '2026-12-25': -3 },
        now: new Date('2026-12-26T00:00:10.000Z'),
      }),
    ).rejects.toThrow('没有可保存的有效学习时长')

    expect(await listStudySessions()).toEqual([])
    expect(await db.dailyStats.count()).toBe(0)
  })

  it('校验日期与整数秒，拒绝非法入参', async () => {
    await expect(
      persistEffectiveStudyTime({
        session: makeSessionInput(),
        secondsByDate: { '2026-13-40': 5 },
        now: new Date('2026-12-26T00:00:10.000Z'),
      }),
    ).rejects.toThrow('学习日期无效：2026-13-40')

    await expect(
      persistEffectiveStudyTime({
        session: makeSessionInput(),
        secondsByDate: { '2026-12-26': 1.5 },
        now: new Date('2026-12-26T00:00:10.000Z'),
      }),
    ).rejects.toThrow('有效学习秒数必须为整数')

    await expect(
      persistEffectiveStudyTime({
        sessionId: 999,
        secondsByDate: { '2026-12-26': 10 },
        now: new Date('2026-12-26T00:00:10.000Z'),
      }),
    ).rejects.toThrow('学习记录不存在')

    expect(await listStudySessions()).toEqual([])
  })

  it('已有会话追加空秒数时只刷新结束时间，不增加有效时长', async () => {
    const first = await persistEffectiveStudyTime({
      session: makeSessionInput(),
      secondsByDate: { '2026-12-26': 10 },
      now: new Date('2026-12-26T00:00:10.000Z'),
    })
    const touched = await persistEffectiveStudyTime({
      sessionId: first.session.id,
      secondsByDate: {},
      now: new Date('2026-12-26T00:00:20.000Z'),
    })
    expect(touched.addedSeconds).toBe(0)
    expect(touched.session.effectiveSeconds).toBe(10)
    expect(touched.session.endedAt).toBe('2026-12-26T00:00:20.000Z')
    expect((await db.dailyStats.get('2026-12-26'))?.effectiveSeconds).toBe(10)
  })

  it('StudySessions 服务支持新增、读取、区间查询、修改与删除', async () => {
    const base = makeSessionInput({
      type: 'scene_unit',
      startedAt: '2026-12-26T08:00:00.000Z',
      endedAt: '2026-12-26T08:05:00.000Z',
      effectiveSeconds: 120,
      sceneId: 'coffee-shop',
      unitId: 'coffee-shop-placing-an-order',
    })
    const created = await createStudySession(base)
    expect(typeof created.id).toBe('number')
    expect(created.effectiveSeconds).toBe(120)
    const id = created.id ?? 0

    expect(await getStudySession(id)).toEqual(created)
    expect(await getStudySession(999_999)).toBeUndefined()
    expect((await listStudySessions()).map((session) => session.id)).toEqual([id])
    expect(
      await listStudySessionsByRange('2026-12-26T07:59:59.000Z', '2026-12-26T08:00:00.000Z'),
    ).toEqual([created])
    expect(await listStudySessionsByRange(base.endedAt, base.startedAt)).toEqual([])

    const updated = await updateStudySession(id, { effectiveSeconds: 150, wordsLearned: 2 })
    expect(updated).toMatchObject({
      id,
      type: 'scene_unit',
      effectiveSeconds: 150,
      wordsLearned: 2,
      sceneId: 'coffee-shop',
      unitId: 'coffee-shop-placing-an-order',
    })

    await deleteStudySession(id)
    expect(await getStudySession(id)).toBeUndefined()
    expect(await listStudySessions()).toEqual([])
  })

  it('StudySessions 服务拒绝非法时间、负数与不存在的记录', async () => {
    const base = makeSessionInput({
      startedAt: '2026-12-26T08:00:00.000Z',
      endedAt: '2026-12-26T08:05:00.000Z',
      effectiveSeconds: 120,
    })
    await expect(
      createStudySession({ ...base, endedAt: '2026-12-26T07:59:59.000Z' }),
    ).rejects.toThrow('结束时间不能早于开始时间')
    await expect(createStudySession({ ...base, startedAt: 'not-a-date' })).rejects.toThrow(
      '开始时间无效',
    )
    await expect(createStudySession({ ...base, effectiveSeconds: -1 })).rejects.toThrow(
      '有效学习时长无效',
    )
    await expect(listStudySessionsByRange('not-a-date', base.endedAt)).rejects.toThrow(
      '开始时间无效',
    )
    await expect(updateStudySession(999_999, { effectiveSeconds: 10 })).rejects.toThrow(
      '学习记录不存在',
    )

    const created = await createStudySession(base)
    const id = created.id ?? 0
    await expect(updateStudySession(id, { endedAt: '2026-12-25T00:00:00.000Z' })).rejects.toThrow(
      '结束时间不能早于开始时间',
    )
    expect((await getStudySession(id))?.endedAt).toBe(base.endedAt)
  })
})

describe('My Learning 统计规则（纯函数）', () => {
  it('任意真实学习活动都算作活跃日', () => {
    expect(hasLearningActivity(undefined)).toBe(false)
    expect(hasLearningActivity(makeStats(TODAY_KEY))).toBe(false)
    expect(hasLearningActivity(makeStats(TODAY_KEY, { effectiveSeconds: 1 }))).toBe(true)
    expect(hasLearningActivity(makeStats(TODAY_KEY, { wordsLearned: 1 }))).toBe(true)
    expect(hasLearningActivity(makeStats(TODAY_KEY, { wordsReviewed: 1 }))).toBe(true)
    expect(hasLearningActivity(makeStats(TODAY_KEY, { unitsCompleted: 1 }))).toBe(true)
    expect(hasLearningActivity(makeStats(TODAY_KEY, { scenesCompleted: 1 }))).toBe(true)
    expect(hasLearningActivity(makeStats(TODAY_KEY, { simulationTotal: 1 }))).toBe(true)
    expect(hasLearningActivity(makeStats(TODAY_KEY, { simulationCorrect: 1 }))).toBe(true)
  })

  it('连续学习天数：今天活跃从今天倒数，今天不活跃从昨天倒数', () => {
    const todayOnly = calculateLearningStreak(
      [makeStats('2026-12-26', { effectiveSeconds: 30 })],
      NOW,
    )
    expect(todayOnly).toEqual({ currentDays: 1, totalActiveDays: 1, todayActive: true })

    const yesterdayRun = calculateLearningStreak(
      [
        makeStats('2026-12-25', { effectiveSeconds: 60 }),
        makeStats('2026-12-24', { wordsLearned: 2 }),
        makeStats('2026-12-22', { effectiveSeconds: 60 }),
      ],
      NOW,
    )
    expect(yesterdayRun).toEqual({ currentDays: 2, totalActiveDays: 3, todayActive: false })

    const currentRun = calculateLearningStreak(
      [
        makeStats('2026-12-26', { effectiveSeconds: 10 }),
        makeStats('2026-12-25', { effectiveSeconds: 10 }),
        makeStats('2026-12-24', { effectiveSeconds: 10 }),
        makeStats('2026-12-23'),
        makeStats('2026-12-22', { effectiveSeconds: 10 }),
      ],
      NOW,
    )
    expect(currentRun).toEqual({ currentDays: 3, totalActiveDays: 4, todayActive: true })

    const broken = calculateLearningStreak(
      [
        makeStats('2026-12-26'),
        makeStats('2026-12-25'),
        makeStats('2026-12-24', { effectiveSeconds: 30 }),
      ],
      NOW,
    )
    expect(broken).toEqual({ currentDays: 0, totalActiveDays: 1, todayActive: false })

    expect(calculateLearningStreak([], NOW)).toEqual({
      currentDays: 0,
      totalActiveDays: 0,
      todayActive: false,
    })
  })

  it('未来日期的记录不计入截至今天的活跃天数', () => {
    const streak = calculateLearningStreak(
      [
        makeStats('2026-12-26', { effectiveSeconds: 30 }),
        makeStats('2026-12-27', { effectiveSeconds: 30 }),
      ],
      NOW,
    )
    expect(streak).toEqual({ currentDays: 1, totalActiveDays: 1, todayActive: true })
  })

  it('最近 7 天按日期从早到晚排列，包含今天与星期标签', () => {
    const days = buildRecentDays(
      [
        makeStats('2026-12-26', { effectiveSeconds: 900 }),
        makeStats('2026-12-24', { effectiveSeconds: 600 }),
        makeStats('2026-12-22', { effectiveSeconds: 120 }),
        makeStats('2026-12-19', { effectiveSeconds: 999 }),
      ],
      NOW,
      7,
    )

    expect(days.map((day) => day.date)).toEqual([
      '2026-12-20',
      '2026-12-21',
      '2026-12-22',
      '2026-12-23',
      '2026-12-24',
      '2026-12-25',
      '2026-12-26',
    ])
    expect(days.map((day) => day.weekdayLabel)).toEqual(['日', '一', '二', '三', '四', '五', '六'])
    expect(days.map((day) => day.effectiveSeconds)).toEqual([0, 0, 120, 0, 600, 0, 900])
    expect(days.map((day) => day.active)).toEqual([false, false, true, false, true, false, true])
    expect(days.map((day) => day.isToday)).toEqual([false, false, false, false, false, false, true])
    expect(toLocalDateKey(NOW)).toBe('2026-12-26')
  })

  it('有效学习时长格式化为可读中文', () => {
    expect(formatEffectiveDuration(0)).toBe('0 分钟')
    expect(formatEffectiveDuration(-10)).toBe('0 分钟')
    expect(formatEffectiveDuration(Number.NaN)).toBe('0 分钟')
    expect(formatEffectiveDuration(45)).toBe('45 秒')
    expect(formatEffectiveDuration(59.9)).toBe('59 秒')
    expect(formatEffectiveDuration(60)).toBe('1 分钟')
    expect(formatEffectiveDuration(125)).toBe('2 分钟')
    expect(formatEffectiveDuration(3_600)).toBe('1 小时')
    expect(formatEffectiveDuration(3_900)).toBe('1 小时 5 分钟')
  })

  it('已完成场景按单元记录派生，忽略未开放与无单元场景', () => {
    const scenes = [
      makeScene({ id: 'scene-a', unitIds: ['u1', 'u2'] }),
      makeScene({ id: 'scene-b', unitIds: ['u3', 'u4'] }),
      makeScene({ id: 'scene-c', unitIds: [] }),
      makeScene({ id: 'scene-d', status: 'coming_soon', unitIds: ['u5'] }),
    ]
    const progressList = [
      makeUnitProgress('scene-a', 'u1', { status: 'completed' }),
      makeUnitProgress('scene-a', 'u2', { status: 'completed' }),
      makeUnitProgress('scene-b', 'u3'),
      makeUnitProgress('scene-b', 'u4', { status: 'in_progress', currentStep: 2 }),
      makeUnitProgress('scene-d', 'u5', { status: 'completed' }),
    ]

    expect(buildSceneCompletionSummary(scenes, progressList)).toEqual({
      completedScenes: 1,
      inProgressScenes: 1,
      availableSceneCount: 3,
      completedSceneNames: ['scene-a'],
    })

    expect(buildSceneCompletionSummary(scenes, [])).toEqual({
      completedScenes: 0,
      inProgressScenes: 0,
      availableSceneCount: 3,
      completedSceneNames: [],
    })
  })
})

describe('My Learning 真实数据汇总', () => {
  beforeEach(async () => {
    if (!db.isOpen()) await db.open()
    await Promise.all(db.tables.map((table) => table.clear()))
  })

  afterAll(async () => {
    db.close()
    await db.delete()
  })

  it('没有任何记录时五项指标显示真实的 0，不生成占位数据', async () => {
    const data = await loadMyLearningData(NOW)

    expect(data.hasLearningRecords).toBe(false)
    expect(data.today).toEqual({
      date: TODAY_KEY,
      effectiveSeconds: 0,
      effectiveMinutes: 0,
      dailyMinutesGoal: 15,
      minutesPercent: 0,
      wordsLearned: 0,
      wordsReviewed: 0,
      dailyNewWordGoal: 20,
      newWordsPercent: 0,
    })
    expect(data.recentDays).toHaveLength(7)
    expect(data.recentDays.every((day) => day.effectiveSeconds === 0 && !day.active)).toBe(true)
    expect(data.recentDays[6]?.isToday).toBe(true)
    expect(data.streak).toEqual({ currentDays: 0, totalActiveDays: 0, todayActive: false })
    expect(data.mastery).toEqual({
      totalMastered: 0,
      familiarWords: 0,
      masteredWords: 0,
      learningWords: 0,
      learnedTotal: 0,
      dueCount: 0,
    })
    expect(data.scenes).toMatchObject({
      completedScenes: 0,
      inProgressScenes: 0,
      availableSceneCount: 3,
      completedSceneNames: [],
    })
    expect(data.wordbooks).toHaveLength(3)
    expect(data.wordbooks.every((book) => book.learnedWords === 0)).toBe(true)
    expect(data.wordbooks.every((book) => book.completionRate === 0)).toBe(true)
    expect(data.wordbooks.some((book) => book.isActive)).toBe(false)
  })

  it('汇总累计掌握、每日时长、连续天数、已完成场景与词书进度', async () => {
    const { content, user } = getDataAccess()
    const futureIso = new Date(NOW.getTime() + 5 * 86_400_000).toISOString()
    const dueIso = new Date(NOW.getTime() - 60_000).toISOString()

    await user.profile.savePatch({
      activeWordbookId: 'cet4',
      dailyMinutesGoal: 30,
      dailyNewWordGoal: 10,
    })

    await db.dailyStats.bulkPut([
      makeStats('2026-12-19', { effectiveSeconds: 999 }),
      makeStats('2026-12-20'),
      makeStats('2026-12-21'),
      makeStats('2026-12-22', { effectiveSeconds: 120 }),
      makeStats('2026-12-23'),
      makeStats('2026-12-24', { effectiveSeconds: 600, wordsReviewed: 2 }),
      makeStats('2026-12-25', { effectiveSeconds: 300, wordsLearned: 1 }),
      makeStats(TODAY_KEY, { wordsLearned: 2, wordsReviewed: 3 }),
    ])

    // destination 跨 CET-4 与 IELTS，accommodation 跨 CET-6 与 IELTS：
    // 词书各自统计已掌握，但全局累计掌握词汇只计 2 个；beverage（CET-6）已到期待复习。
    await user.userWords.save({
      ...createWordProgress('destination', 'mastered', NOW),
      nextReviewAt: futureIso,
    })
    await user.userWords.save({
      ...createWordProgress('accommodation', 'mastered', NOW),
      nextReviewAt: futureIso,
    })
    await user.userWords.save({
      ...createWordProgress('beverage', 'learning', NOW),
      nextReviewAt: dueIso,
    })

    const coffeeUnits = await content.scenarioUnits.listByScene('coffee-shop')
    const sceneUnitIds = coffeeUnits.map((unit) => unit.id)
    for (const [index, unit] of coffeeUnits.entries()) {
      await user.userScenarios.save(
        makeUnitProgress('coffee-shop', unit.id),
        index === coffeeUnits.length - 1
          ? { unitCompletion: { dateKey: TODAY_KEY, sceneUnitIds } }
          : undefined,
      )
    }

    const startedAt = new Date(NOW.getTime() - 15 * 60_000).toISOString()
    await persistEffectiveStudyTime({
      session: makeSessionInput({ startedAt, endedAt: startedAt }),
      secondsByDate: { [TODAY_KEY]: 900 },
      now: NOW,
    })

    const data = await loadMyLearningData(NOW)
    expect(data.hasLearningRecords).toBe(true)

    // 每日学习时长与每日目标
    expect(data.today).toEqual({
      date: TODAY_KEY,
      effectiveSeconds: 900,
      effectiveMinutes: 15,
      dailyMinutesGoal: 30,
      minutesPercent: 50,
      wordsLearned: 2,
      wordsReviewed: 3,
      dailyNewWordGoal: 10,
      newWordsPercent: 20,
    })

    // 最近 7 天真实趋势
    expect(data.recentDays.map((day) => day.date)).toEqual([
      '2026-12-20',
      '2026-12-21',
      '2026-12-22',
      '2026-12-23',
      '2026-12-24',
      '2026-12-25',
      '2026-12-26',
    ])
    expect(data.recentDays.map((day) => day.effectiveSeconds)).toEqual([
      0, 0, 120, 0, 600, 300, 900,
    ])
    expect(data.recentDays.map((day) => day.active)).toEqual([
      false,
      false,
      true,
      false,
      true,
      true,
      true,
    ])

    // 连续学习天数：今天、昨天、前天连续 3 天；活跃日还包括 22 日与 7 天窗口外的 19 日
    expect(data.streak).toEqual({ currentDays: 3, totalActiveDays: 5, todayActive: true })

    // 累计掌握词汇：同一单词跨词书 / 场景只计一次
    expect(data.mastery).toEqual({
      totalMastered: 2,
      familiarWords: 0,
      masteredWords: 2,
      learningWords: 1,
      learnedTotal: 3,
      dueCount: 1,
    })

    // 已完成场景：咖啡店 6 个单元全部完成
    const coffeeScene = await content.scenarios.getById('coffee-shop')
    if (!coffeeScene) throw new Error('测试内容缺少咖啡店场景')
    expect(data.scenes).toEqual({
      completedScenes: 1,
      inProgressScenes: 0,
      availableSceneCount: 3,
      completedSceneNames: [coffeeScene.nameZh || coffeeScene.name],
    })

    // 词书进度：各词书按自己的词表统计，共享词在词书内各自计入但在全局只计一次
    expect(data.wordbooks).toHaveLength(3)
    const cet4 = data.wordbooks.find((book) => book.id === 'cet4')
    const cet6 = data.wordbooks.find((book) => book.id === 'cet6')
    const ielts = data.wordbooks.find((book) => book.id === 'ielts')
    expect(cet4).toMatchObject({
      totalWords: 30,
      learnedWords: 1,
      masteredWords: 1,
      isActive: true,
    })
    expect(cet6).toMatchObject({ learnedWords: 2, masteredWords: 1, isActive: false })
    expect(ielts).toMatchObject({ learnedWords: 2, masteredWords: 2, isActive: false })
    expect(cet4?.completionRate).toBeCloseTo(100 / 30, 6)
    expect(cet4?.masteryRate).toBeCloseTo(100 / 30, 6)
    expect(ielts?.completionRate).toBeCloseTo(200 / 30, 6)
    expect(ielts?.masteryRate).toBeCloseTo(200 / 30, 6)
    const perBookMastered = data.wordbooks.reduce((sum, book) => sum + book.masteredWords, 0)
    expect(perBookMastered).toBe(4)
    expect(data.mastery.totalMastered).toBe(2)
  })
})
