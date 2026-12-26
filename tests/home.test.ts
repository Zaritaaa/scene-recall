import 'fake-indexeddb/auto'
import { afterAll, beforeEach, describe, expect, it } from 'vitest'
import { db } from '@/data/db/database'
import { completeOnboarding, getProfile } from '@/data/repositories/profile-repository'
import { loadHomeSummary } from '@/services/home'
import {
  getRecommendedWordbookId,
  normalizeLearningGoals,
  saveDailyGoals,
  toggleLearningGoal,
  validateDailyGoalInput,
} from '@/services/learning-plan'
import { isWordDue } from '@/services/review'
import {
  calculateDailyGoalProgress,
  calculateWordbookProgress,
  toLocalDateKey,
} from '@/services/stats'
import type { Wordbook } from '@/types/content'
import type { UserWordProgress } from '@/types/progress'

function makeProgress(
  overrides: Partial<UserWordProgress> & Pick<UserWordProgress, 'wordId'>,
): UserWordProgress {
  const timestamp = '2026-12-25T08:00:00.000Z'
  return {
    phase: 'learning',
    isFavorite: false,
    firstLearnedAt: timestamp,
    lastStudiedAt: timestamp,
    nextReviewAt: timestamp,
    intervalDays: 1,
    easeFactor: 2.5,
    consecutiveCorrect: 1,
    lapses: 0,
    correctCount: 1,
    wrongCount: 0,
    ...overrides,
  }
}

describe('统计与复习规则', () => {
  it('按本地日期生成 YYYY-MM-DD 日期键', () => {
    expect(toLocalDateKey(new Date(2026, 11, 25, 23, 59))).toBe('2026-12-25')
    expect(toLocalDateKey(new Date(2026, 0, 5, 0, 0))).toBe('2026-01-05')
  })

  it('词书完成率与掌握率分开计算（D6）', () => {
    const wordbook: Wordbook = {
      id: 'demo-book',
      name: '演示词书',
      description: '单元测试用词书',
      wordIds: ['w1', 'w2', 'w3', 'w4'],
    }
    const progressList = [
      makeProgress({ wordId: 'w1', phase: 'learning' }),
      makeProgress({ wordId: 'w2', phase: 'familiar' }),
      makeProgress({ wordId: 'w3', phase: 'mastered' }),
      makeProgress({ wordId: 'outside', phase: 'mastered' }),
    ]

    expect(calculateWordbookProgress(wordbook, progressList)).toEqual({
      totalWords: 4,
      learnedWords: 3,
      masteredWords: 2,
      completionRate: 75,
      masteryRate: 50,
    })
  })

  it('空词书的完成率与掌握率为 0', () => {
    const wordbook: Wordbook = {
      id: 'empty-book',
      name: '空词书',
      description: '暂无词表',
      wordIds: [],
    }
    expect(calculateWordbookProgress(wordbook, [makeProgress({ wordId: 'w1' })])).toEqual({
      totalWords: 0,
      learnedWords: 0,
      masteredWords: 0,
      completionRate: 0,
      masteryRate: 0,
    })
  })

  it('每日目标进度按比例计算并封顶 100%', () => {
    const partial = calculateDailyGoalProgress(
      { wordsLearned: 8, effectiveSeconds: 720 },
      { dailyNewWordGoal: 20, dailyMinutesGoal: 15 },
    )
    expect(partial.newWordsPercent).toBe(40)
    expect(partial.minutesPercent).toBe(80)

    const exceeded = calculateDailyGoalProgress(
      { wordsLearned: 30, effectiveSeconds: 3600 },
      { dailyNewWordGoal: 20, dailyMinutesGoal: 15 },
    )
    expect(exceeded.newWordsPercent).toBe(100)
    expect(exceeded.minutesPercent).toBe(100)
  })

  it('待复习判定：任意已学状态（含已掌握）到期都进入待复习', () => {
    const now = new Date('2026-12-25T10:00:00.000Z')
    expect(isWordDue({ phase: 'learning', nextReviewAt: '2026-12-25T09:00:00.000Z' }, now)).toBe(
      true,
    )
    expect(isWordDue({ phase: 'familiar', nextReviewAt: '2026-12-25T09:00:00.000Z' }, now)).toBe(
      true,
    )
    expect(isWordDue({ phase: 'learning', nextReviewAt: '2026-12-25T11:00:00.000Z' }, now)).toBe(
      false,
    )
    expect(isWordDue({ phase: 'mastered', nextReviewAt: '2026-12-24T09:00:00.000Z' }, now)).toBe(
      true,
    )
    expect(isWordDue({ phase: 'mastered', nextReviewAt: '2026-12-26T09:00:00.000Z' }, now)).toBe(
      false,
    )
  })

  it('每日目标输入校验与词书推荐规则', () => {
    expect(validateDailyGoalInput('20', 'newWords')).toEqual({ ok: true, value: 20 })
    expect(validateDailyGoalInput('0', 'newWords').ok).toBe(false)
    expect(validateDailyGoalInput('20.5', 'newWords').ok).toBe(false)
    expect(validateDailyGoalInput('abc', 'minutes').ok).toBe(false)
    expect(validateDailyGoalInput('', 'minutes').ok).toBe(false)
    expect(validateDailyGoalInput('3', 'minutes').ok).toBe(false)
    expect(validateDailyGoalInput('30', 'minutes')).toEqual({ ok: true, value: 30 })

    const wordbookIds = ['cet4', 'cet6', 'ielts']
    expect(getRecommendedWordbookId(['cet4'], wordbookIds)).toBe('cet4')
    expect(getRecommendedWordbookId(['ielts'], wordbookIds)).toBe('ielts')
    expect(getRecommendedWordbookId(['daily'], wordbookIds)).toBeNull()
    expect(getRecommendedWordbookId([], wordbookIds)).toBeNull()
    expect(getRecommendedWordbookId(null, wordbookIds)).toBeNull()
    expect(getRecommendedWordbookId(['cet6'], ['cet4'])).toBeNull()

    // 多选学习方向：按固定顺序 CET-4 → CET-6 → IELTS 推荐第一个可用的对应词书
    expect(getRecommendedWordbookId(['ielts', 'cet4'], wordbookIds)).toBe('cet4')
    expect(getRecommendedWordbookId(['ielts', 'cet6', 'cet4'], wordbookIds)).toBe('cet4')
    expect(getRecommendedWordbookId(['daily', 'ielts', 'cet6'], wordbookIds)).toBe('cet6')
    expect(getRecommendedWordbookId(['daily', 'business'], wordbookIds)).toBeNull()
    expect(getRecommendedWordbookId(['ielts', 'cet4'], ['cet6', 'ielts'])).toBe('ielts')
    expect(getRecommendedWordbookId(['ielts', 'cet4'], ['cet6'])).toBeNull()
  })

  it('学习方向多选：规范化去重排序，切换时保留其他已选方向', () => {
    expect(normalizeLearningGoals(['ielts', 'cet4', 'ielts', 'daily'])).toEqual([
      'cet4',
      'ielts',
      'daily',
    ])
    expect(normalizeLearningGoals(undefined)).toEqual([])

    const first = toggleLearningGoal([], 'ielts')
    expect(first).toEqual(['ielts'])
    const withCet4 = toggleLearningGoal(first, 'cet4')
    expect(withCet4).toEqual(['cet4', 'ielts'])
    expect(toggleLearningGoal(withCet4, 'ielts')).toEqual(['cet4'])
    expect(toggleLearningGoal(['cet4'], 'cet4')).toEqual([])
  })
})

describe('首页数据汇总（IndexedDB）', () => {
  beforeEach(async () => {
    if (!db.isOpen()) await db.open()
    await Promise.all(db.tables.map((table) => table.clear()))
  })

  afterAll(async () => {
    db.close()
    await db.delete()
  })

  it('新用户：默认每日目标、零进度、无当前词书，推荐 3 个已开放场景', async () => {
    const summary = await loadHomeSummary(new Date(2026, 11, 25, 10, 0))

    expect(summary.onboardingCompleted).toBe(false)
    expect(summary.hasLearningRecords).toBe(false)
    expect(summary.learningGoalLabel).toBeNull()
    expect(summary.englishLevelLabel).toBeNull()
    expect(summary.dailyNewWordGoal).toBe(20)
    expect(summary.dailyMinutesGoal).toBe(15)
    expect(summary.today.wordsLearned).toBe(0)
    expect(summary.today.wordsReviewed).toBe(0)
    expect(summary.today.effectiveSeconds).toBe(0)
    expect(summary.today.newWordsPercent).toBe(0)
    expect(summary.today.minutesPercent).toBe(0)
    expect(summary.dueWordCount).toBe(0)
    expect(summary.activeWordbook).toBeNull()
    expect(summary.recommendedScenes.map((scene) => scene.id)).toEqual([
      'coffee-shop',
      'restaurant',
      'airport',
    ])
    expect(summary.recommendedScenes[0]?.categoryName).toBe('生活服务')
    expect(summary.recommendedScenes[0]?.coverImage).toBe('/images/scenes/coffee-shop.jpg')
  })

  it('完成首次引导并产生记录后：读取真实档案、今日进度与待复习数量', async () => {
    const now = new Date(2026, 11, 25, 10, 0)
    const todayKey = toLocalDateKey(now)
    const hoursFromNow = (hours: number) => new Date(now.getTime() + hours * 3600_000).toISOString()

    await completeOnboarding({
      learningGoals: ['ielts', 'cet4'],
      englishLevel: 'cet4',
      activeWordbookId: 'cet4',
    })
    await db.dailyStats.put({
      date: todayKey,
      effectiveSeconds: 720,
      wordsLearned: 8,
      wordsReviewed: 4,
      unitsCompleted: 0,
      scenesCompleted: 0,
      simulationCorrect: 0,
      simulationTotal: 0,
    })
    await db.wordProgress.bulkPut([
      makeProgress({ wordId: 'due-1', phase: 'learning', nextReviewAt: hoursFromNow(-24) }),
      makeProgress({ wordId: 'due-2', phase: 'familiar', nextReviewAt: hoursFromNow(-1) }),
      makeProgress({ wordId: 'future-1', phase: 'learning', nextReviewAt: hoursFromNow(24) }),
      makeProgress({ wordId: 'mastered-1', phase: 'mastered', nextReviewAt: hoursFromNow(-48) }),
    ])

    const summary = await loadHomeSummary(now)

    expect(summary.onboardingCompleted).toBe(true)
    expect(summary.hasLearningRecords).toBe(true)
    expect(summary.learningGoalLabel).toBe('CET-4、IELTS')
    expect(summary.englishLevelLabel).toBe('CET-4')
    expect(summary.activeWordbook?.id).toBe('cet4')
    expect(summary.activeWordbook?.name).toBe('CET-4 核心词汇')
    expect(summary.today.wordsLearned).toBe(8)
    expect(summary.today.wordsReviewed).toBe(4)
    expect(summary.today.effectiveSeconds).toBe(720)
    expect(summary.today.newWordsPercent).toBe(40)
    expect(summary.today.minutesPercent).toBe(80)
    expect(summary.dueWordCount).toBe(3)
  })

  it('修改每日目标后写入本地档案并反映到首页', async () => {
    const now = new Date(2026, 11, 25, 10, 0)
    await saveDailyGoals(30, 25)

    const summary = await loadHomeSummary(now)
    const storedProfile = await getProfile()

    expect(summary.dailyNewWordGoal).toBe(30)
    expect(summary.dailyMinutesGoal).toBe(25)
    expect(storedProfile?.dailyNewWordGoal).toBe(30)
    expect(storedProfile?.dailyMinutesGoal).toBe(25)
    expect(storedProfile?.onboardingCompleted).toBe(false)
  })
})
