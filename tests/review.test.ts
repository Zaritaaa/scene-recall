import 'fake-indexeddb/auto'
import { afterAll, beforeEach, describe, expect, it } from 'vitest'
import { db } from '@/data/db/database'
import { getAllWords, getWordById } from '@/data/repositories/content-repository'
import { getReviewLogsByWordId } from '@/data/repositories/review-repository'
import { getDailyStats } from '@/data/repositories/stats-repository'
import { getWordProgress } from '@/data/repositories/vocabulary-repository'
import {
  buildReviewQuestion,
  buildReviewSession,
  createReviewLog,
  createReviewSession,
  DEFAULT_EASE_FACTOR,
  FORGOT_SHORT_INTERVAL_DAYS,
  formatReviewInterval,
  getNextReviewAt,
  getReviewDefinition,
  getWordDisplayStatus,
  INITIAL_REVIEW_INTERVAL_DAYS,
  isWordDue,
  loadReviewOverview,
  MIN_EASE_FACTOR,
  scheduleReview,
  submitReviewAnswer,
} from '@/services/review'
import { toLocalDateKey } from '@/services/stats'
import { createWordProgress, setWordFavorite, setWordPhase } from '@/services/vocabulary'
import type { Word } from '@/types/content'
import type { UserWordProgress } from '@/types/progress'

const DAY_MS = 24 * 60 * 60 * 1000
const NOW = new Date(2026, 11, 26, 10, 0, 0)

function daysFrom(base: Date, days: number): Date {
  return new Date(base.getTime() + days * DAY_MS)
}

function requireWord(wordId: string): Word {
  const word = getWordById(wordId)
  if (!word) throw new Error(`测试数据缺少单词：${wordId}`)
  return word
}

function makeProgress(wordId: string, overrides: Partial<UserWordProgress> = {}): UserWordProgress {
  return {
    ...createWordProgress(wordId, 'learning', NOW),
    ...overrides,
  }
}

function makeWord(base: Word, id: string, definition: string): Word {
  return {
    ...base,
    id,
    text: id,
    meanings: [{ partOfSpeech: 'n.', definition }],
    examples: [],
    collocations: [],
    sceneIds: [],
  }
}

function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296
    return state / 4294967296
  }
}

describe('间隔复习调度算法（纯函数）', () => {
  it('新词初始进度：学习中、间隔 1 天、连续答对 0、难度系数 2.5', () => {
    const record = createWordProgress('delay', 'learning', NOW)
    expect(DEFAULT_EASE_FACTOR).toBe(2.5)
    expect(MIN_EASE_FACTOR).toBe(1.3)
    expect(INITIAL_REVIEW_INTERVAL_DAYS).toEqual({ learning: 1, familiar: 4, mastered: 15 })
    expect(record).toMatchObject({
      phase: 'learning',
      intervalDays: 1,
      easeFactor: 2.5,
      consecutiveCorrect: 0,
      correctCount: 0,
      wrongCount: 0,
      lapses: 0,
      nextReviewAt: daysFrom(NOW, 1).toISOString(),
    })
    expect(record.lastReviewedAt).toBeUndefined()
  })

  it('连续答对：间隔依次 2 / 4 / 7 天，第 4 次进入已掌握并按上次间隔 × 难度系数延长', () => {
    let progress = createWordProgress('delay', 'learning', NOW)

    const first = scheduleReview(progress, 'correct', NOW)
    expect(first).toMatchObject({
      phase: 'learning',
      consecutiveCorrect: 1,
      intervalDays: 2,
      easeFactor: 2.5,
      correctCount: 1,
      wrongCount: 0,
      lastReviewedAt: NOW.toISOString(),
      lastSource: 'review',
      nextReviewAt: daysFrom(NOW, 2).toISOString(),
    })

    const second = scheduleReview(first, 'correct', NOW)
    expect(second).toMatchObject({
      phase: 'familiar',
      consecutiveCorrect: 2,
      intervalDays: 4,
      correctCount: 2,
      nextReviewAt: daysFrom(NOW, 4).toISOString(),
    })

    const third = scheduleReview(second, 'correct', NOW)
    expect(third).toMatchObject({
      phase: 'familiar',
      consecutiveCorrect: 3,
      intervalDays: 7,
      correctCount: 3,
      nextReviewAt: daysFrom(NOW, 7).toISOString(),
    })

    // 第 4 次：7 × 2.5 = 17.5 → 四舍五入 18 天，进入已掌握
    const fourth = scheduleReview(third, 'correct', NOW)
    expect(fourth).toMatchObject({
      phase: 'mastered',
      consecutiveCorrect: 4,
      intervalDays: 18,
      easeFactor: 2.5,
      correctCount: 4,
      nextReviewAt: daysFrom(NOW, 18).toISOString(),
    })

    // 第 5 次：以上次间隔 18 × 2.5 = 45 天继续延长
    progress = scheduleReview(fourth, 'correct', NOW)
    expect(progress).toMatchObject({
      phase: 'mastered',
      consecutiveCorrect: 5,
      intervalDays: 45,
      correctCount: 5,
      nextReviewAt: daysFrom(NOW, 45).toISOString(),
    })
  })

  it('不稳定表现不会直接变成已掌握：3 次答对 → 答错 → 3 次答对仍是基本掌握', () => {
    let progress = createWordProgress('delay', 'learning', NOW)
    progress = scheduleReview(progress, 'correct', NOW)
    progress = scheduleReview(progress, 'correct', NOW)
    progress = scheduleReview(progress, 'correct', NOW)
    expect(progress).toMatchObject({ phase: 'familiar', consecutiveCorrect: 3, intervalDays: 7 })

    const lapsed = scheduleReview(progress, 'wrong', NOW)
    expect(lapsed).toMatchObject({
      phase: 'learning',
      consecutiveCorrect: 0,
      intervalDays: 1,
      easeFactor: 2.2,
      lapses: 1,
      wrongCount: 1,
      correctCount: 3,
      lastReviewedAt: NOW.toISOString(),
      lastSource: 'review',
      nextReviewAt: daysFrom(NOW, 1).toISOString(),
    })

    let recovered = scheduleReview(lapsed, 'correct', NOW)
    expect(recovered).toMatchObject({ phase: 'learning', consecutiveCorrect: 1, intervalDays: 2 })
    recovered = scheduleReview(recovered, 'correct', NOW)
    expect(recovered).toMatchObject({ phase: 'familiar', consecutiveCorrect: 2, intervalDays: 4 })
    recovered = scheduleReview(recovered, 'correct', NOW)
    expect(recovered).toMatchObject({ phase: 'familiar', consecutiveCorrect: 3, intervalDays: 7 })
    expect(recovered.phase).not.toBe('mastered')

    const promoted = scheduleReview(recovered, 'correct', NOW)
    expect(promoted).toMatchObject({
      phase: 'mastered',
      consecutiveCorrect: 4,
      // 答错后难度系数 2.2，连续 4 次答对累加到 2.4；7 × 2.4 = 16.8 → 17 天
      easeFactor: 2.4,
      intervalDays: 17,
    })
  })

  it('已掌握单词答错会回到学习中并重新累计，连续答对 4 次才再次掌握', () => {
    const mastered = makeProgress('delay', {
      phase: 'mastered',
      consecutiveCorrect: 4,
      intervalDays: 18,
      easeFactor: 2.5,
      correctCount: 4,
    })
    const demoted = scheduleReview(mastered, 'wrong', NOW)
    expect(demoted).toMatchObject({
      phase: 'learning',
      consecutiveCorrect: 0,
      intervalDays: 1,
      easeFactor: 2.2,
      lapses: 1,
      wrongCount: 1,
      nextReviewAt: daysFrom(NOW, 1).toISOString(),
    })

    let progress = demoted
    for (let index = 0; index < 3; index += 1) {
      progress = scheduleReview(progress, 'correct', NOW)
    }
    expect(progress).toMatchObject({ phase: 'familiar', consecutiveCorrect: 3, intervalDays: 7 })
    progress = scheduleReview(progress, 'correct', NOW)
    expect(progress).toMatchObject({
      phase: 'mastered',
      consecutiveCorrect: 4,
      intervalDays: 17,
      correctCount: 8,
    })
  })

  it('答错间隔规则：原间隔大于 1 天重置为 1 天，否则 10 分钟后重试', () => {
    const longInterval = makeProgress('delay', {
      phase: 'familiar',
      consecutiveCorrect: 2,
      intervalDays: 4,
      easeFactor: 2.5,
      correctCount: 2,
    })
    const reset = scheduleReview(longInterval, 'wrong', NOW)
    expect(reset).toMatchObject({
      phase: 'learning',
      consecutiveCorrect: 0,
      intervalDays: 1,
      easeFactor: 2.2,
      lapses: 1,
      wrongCount: 1,
      correctCount: 2,
      nextReviewAt: daysFrom(NOW, 1).toISOString(),
    })

    // 重置后的间隔正好是 1 天（≤ 1 天），再次答错改为 10 分钟后
    const short = scheduleReview(reset, 'wrong', NOW)
    expect(short.intervalDays).toBeCloseTo(FORGOT_SHORT_INTERVAL_DAYS, 10)
    expect(new Date(short.nextReviewAt).getTime() - NOW.getTime()).toBe(10 * 60 * 1000)
    expect(short).toMatchObject({
      phase: 'learning',
      consecutiveCorrect: 0,
      easeFactor: 1.9,
      lapses: 2,
      wrongCount: 2,
    })

    // 新词首次作答就答错：原间隔 1 天 → 10 分钟后重试
    const fresh = scheduleReview(createWordProgress('menu', 'learning', NOW), 'wrong', NOW)
    expect(fresh.intervalDays).toBeCloseTo(FORGOT_SHORT_INTERVAL_DAYS, 10)
    expect(new Date(fresh.nextReviewAt).getTime() - NOW.getTime()).toBe(10 * 60 * 1000)
    expect(fresh.easeFactor).toBe(2.2)
  })

  it('难度系数上下限：答对最多 2.5，答错最低 1.3', () => {
    const belowCap = makeProgress('delay', { easeFactor: 2.4 })
    expect(scheduleReview(belowCap, 'correct', NOW).easeFactor).toBe(2.45)
    const atCap = makeProgress('delay', { easeFactor: 2.5 })
    expect(scheduleReview(atCap, 'correct', NOW).easeFactor).toBe(2.5)

    const nearFloor = makeProgress('delay', { intervalDays: 4, easeFactor: 1.5 })
    expect(scheduleReview(nearFloor, 'wrong', NOW).easeFactor).toBe(1.3)
    const atFloor = makeProgress('delay', { intervalDays: 4, easeFactor: 1.3 })
    expect(scheduleReview(atFloor, 'wrong', NOW).easeFactor).toBe(1.3)
  })

  it('第 4 次起的间隔按上次间隔 × 难度系数计算，并限制在 15–180 天', () => {
    const tooShort = makeProgress('delay', {
      phase: 'familiar',
      consecutiveCorrect: 3,
      intervalDays: 2,
      easeFactor: 2.5,
    })
    expect(scheduleReview(tooShort, 'correct', NOW)).toMatchObject({
      phase: 'mastered',
      consecutiveCorrect: 4,
      intervalDays: 15,
      nextReviewAt: daysFrom(NOW, 15).toISOString(),
    })

    const tooLong = makeProgress('delay', {
      phase: 'mastered',
      consecutiveCorrect: 5,
      intervalDays: 100,
      easeFactor: 2.5,
    })
    expect(scheduleReview(tooLong, 'correct', NOW)).toMatchObject({
      phase: 'mastered',
      consecutiveCorrect: 6,
      intervalDays: 180,
      nextReviewAt: daysFrom(NOW, 180).toISOString(),
    })

    const reducedEase = makeProgress('delay', {
      phase: 'mastered',
      consecutiveCorrect: 5,
      intervalDays: 20,
      easeFactor: 1.3,
    })
    const extended = scheduleReview(reducedEase, 'correct', NOW)
    expect(extended.easeFactor).toBe(1.35)
    expect(extended.intervalDays).toBe(27)
  })

  it('getNextReviewAt、isWordDue、getWordDisplayStatus 与到期推导', () => {
    const now = new Date('2026-12-26T10:00:00.000Z')
    expect(getNextReviewAt(now, 2)).toBe('2026-12-28T10:00:00.000Z')

    expect(getWordDisplayStatus(null, now)).toBe('new')
    expect(getWordDisplayStatus(undefined, now)).toBe('new')

    const past = '2026-12-26T09:00:00.000Z'
    const exact = '2026-12-26T10:00:00.000Z'
    const future = '2026-12-26T11:00:00.000Z'

    for (const phase of ['learning', 'familiar', 'mastered'] as const) {
      expect(isWordDue({ phase, nextReviewAt: past }, now)).toBe(true)
      expect(isWordDue({ phase, nextReviewAt: exact }, now)).toBe(true)
      expect(isWordDue({ phase, nextReviewAt: future }, now)).toBe(false)
      expect(getWordDisplayStatus(makeProgress('delay', { phase, nextReviewAt: past }), now)).toBe(
        'due',
      )
      expect(
        getWordDisplayStatus(makeProgress('delay', { phase, nextReviewAt: future }), now),
      ).toBe(phase)
    }

    expect(isWordDue({ phase: 'learning', nextReviewAt: 'not-a-date' }, now)).toBe(false)
    expect(
      getWordDisplayStatus(makeProgress('delay', { phase: 'familiar', nextReviewAt: exact }), now),
    ).toBe('due')
  })

  it('createReviewLog 保存前后阶段、间隔、连续答对与下次复习时间快照', () => {
    const previous = makeProgress('delay', {
      phase: 'familiar',
      consecutiveCorrect: 3,
      intervalDays: 7,
      easeFactor: 2.5,
      correctCount: 3,
    })
    const next = scheduleReview(previous, 'correct', NOW)
    const goodLog = createReviewLog(previous, next, true, NOW)
    expect(goodLog).toEqual({
      wordId: 'delay',
      reviewedAt: NOW.toISOString(),
      result: 'good',
      source: 'review',
      previousIntervalDays: 7,
      nextIntervalDays: 18,
      previousPhase: 'familiar',
      nextPhase: 'mastered',
      consecutiveCorrectBefore: 3,
      consecutiveCorrectAfter: 4,
      nextReviewAt: daysFrom(NOW, 18).toISOString(),
    })

    const wrongNext = scheduleReview(previous, 'wrong', NOW)
    const forgotLog = createReviewLog(previous, wrongNext, false, NOW)
    expect(forgotLog).toMatchObject({
      result: 'forgot',
      source: 'review',
      previousIntervalDays: 7,
      nextIntervalDays: 1,
      previousPhase: 'familiar',
      nextPhase: 'learning',
      consecutiveCorrectBefore: 3,
      consecutiveCorrectAfter: 0,
      nextReviewAt: daysFrom(NOW, 1).toISOString(),
    })
  })

  it('formatReviewInterval：分钟、小时与天数', () => {
    expect(formatReviewInterval(FORGOT_SHORT_INTERVAL_DAYS)).toBe('10 分钟')
    expect(formatReviewInterval(0.5)).toBe('12 小时')
    expect(formatReviewInterval(1)).toBe('1 天')
    expect(formatReviewInterval(1.5)).toBe('1.5 天')
    expect(formatReviewInterval(7)).toBe('7 天')
    expect(formatReviewInterval(18)).toBe('18 天')
    expect(formatReviewInterval(0)).toBe('1 天')
  })
})

describe('复习题目生成与会话组装（纯函数）', () => {
  it('看英文选中文释义：4 个不重复真实释义，包含正确答案，干扰项去重', () => {
    const word = requireWord('delay')
    const correct = getReviewDefinition(word)
    const pool = [
      word,
      makeWord(word, 'dup-1', correct),
      makeWord(word, 'dup-2', `  ${correct}  `),
      makeWord(word, 'other-1', '另一种释义甲'),
      makeWord(word, 'other-2', '另一种释义乙'),
      makeWord(word, 'other-3', '另一种释义丙'),
      makeWord(word, 'other-4', '另一种释义丁'),
    ]

    for (let seed = 1; seed <= 20; seed += 1) {
      const question = buildReviewQuestion(word, pool, createSeededRandom(seed))
      expect(question.word.id).toBe(word.id)
      expect(question.correctAnswer).toBe(correct)
      expect(question.options).toHaveLength(4)
      expect(new Set(question.options.map((option) => option.trim().toLowerCase())).size).toBe(4)
      expect(question.options[question.correctIndex]).toBe(correct)
      expect(question.options).toContain(correct)
      for (const option of question.options) {
        expect(option).not.toBe(`  ${correct}  `)
      }
    }
  })

  it('词库可用干扰项不足时优雅降级，且不把单词自身当作干扰项', () => {
    const word = requireWord('delay')
    const pool = [word, makeWord(word, 'other-1', '唯一干扰项')]
    const question = buildReviewQuestion(word, pool, () => 0.42)
    expect(question.options).toHaveLength(2)
    expect(question.options).toContain(getReviewDefinition(word))
    expect(question.options).toContain('唯一干扰项')
    expect(question.options[question.correctIndex]).toBe(getReviewDefinition(word))
  })

  it('buildReviewSession / createReviewSession 保持队列顺序并生成每道题', async () => {
    const delay = requireWord('delay')
    const menu = requireWord('menu')
    const seeds = [
      { word: delay, progress: makeProgress('delay') },
      { word: menu, progress: makeProgress('menu') },
    ]
    const fakePool = [
      delay,
      menu,
      makeWord(delay, 'other-1', '释义一'),
      makeWord(delay, 'other-2', '释义二'),
      makeWord(delay, 'other-3', '释义三'),
    ]
    const items = buildReviewSession(seeds, fakePool, () => 0.3)
    expect(items.map((item) => item.word.id)).toEqual(['delay', 'menu'])
    expect(items[0]?.question.options).toContain(getReviewDefinition(delay))
    expect(items[1]?.question.options).toContain(getReviewDefinition(menu))

    const globalItems = await createReviewSession(seeds, () => 0.4)
    expect(globalItems.map((item) => item.word.id)).toEqual(['delay', 'menu'])
    for (const item of globalItems) {
      expect(item.question.options).toHaveLength(4)
      expect(item.question.options[item.question.correctIndex]).toBe(getReviewDefinition(item.word))
    }
  })
})

describe('间隔复习数据（IndexedDB）', () => {
  beforeEach(async () => {
    if (!db.isOpen()) await db.open()
    await Promise.all(db.tables.map((table) => table.clear()))
  })

  afterAll(async () => {
    db.close()
    await db.delete()
  })

  it('待复习队列：所有已学状态到期都进入队列（含已掌握），按到期从早到晚排列', async () => {
    const menuTime = new Date(NOW.getTime() - 60 * 60 * 1000).toISOString()
    const orderTime = new Date(NOW.getTime() + 12 * 60 * 60 * 1000).toISOString()
    await db.wordProgress.bulkPut([
      makeProgress('snack', {
        phase: 'mastered',
        consecutiveCorrect: 4,
        intervalDays: 15,
        nextReviewAt: daysFrom(NOW, -5).toISOString(),
      }),
      makeProgress('delay', {
        phase: 'learning',
        nextReviewAt: daysFrom(NOW, -2).toISOString(),
      }),
      makeProgress('menu', {
        phase: 'familiar',
        consecutiveCorrect: 2,
        intervalDays: 4,
        nextReviewAt: menuTime,
      }),
      makeProgress('order', {
        phase: 'learning',
        nextReviewAt: orderTime,
      }),
      makeProgress('colleague', {
        phase: 'mastered',
        consecutiveCorrect: 4,
        intervalDays: 15,
        nextReviewAt: daysFrom(NOW, 2).toISOString(),
      }),
    ])

    const overview = await loadReviewOverview(NOW)
    expect(overview.dueItems.map((item) => item.word.id)).toEqual(['snack', 'delay', 'menu'])
    expect(overview.dueItems.map((item) => item.progress.phase)).toEqual([
      'mastered',
      'learning',
      'familiar',
    ])
    expect(overview.totalLearned).toBe(5)
    expect(overview.nextReviewAt).toBe(orderTime)
  })

  it('答对：推进间隔与阶段，同一事务写入进度、历史日志和当天复习数；未到期不可重复提交', async () => {
    const earlier = new Date(NOW.getTime() - 2 * DAY_MS)
    await setWordFavorite('delay', true, earlier)
    await setWordFavorite('menu', true, earlier)
    const todayKey = toLocalDateKey(NOW)
    const earlierKey = toLocalDateKey(earlier)

    const overview = await loadReviewOverview(NOW)
    expect(overview.dueItems.map((item) => item.word.id).sort()).toEqual(['delay', 'menu'])

    const correctAnswer = getReviewDefinition(requireWord('delay'))
    const result = await submitReviewAnswer('delay', correctAnswer, NOW)
    expect(result.isCorrect).toBe(true)
    expect(result.selectedAnswer).toBe(correctAnswer)
    expect(result.correctAnswer).toBe(correctAnswer)
    expect(result.previousProgress).toMatchObject({
      phase: 'learning',
      intervalDays: 1,
      consecutiveCorrect: 0,
    })
    expect(result.progress).toMatchObject({
      wordId: 'delay',
      phase: 'learning',
      consecutiveCorrect: 1,
      intervalDays: 2,
      easeFactor: 2.5,
      correctCount: 1,
      wrongCount: 0,
      lapses: 0,
      lastReviewedAt: NOW.toISOString(),
      lastSource: 'review',
      nextReviewAt: daysFrom(NOW, 2).toISOString(),
    })
    expect(result.log).toMatchObject({
      wordId: 'delay',
      result: 'good',
      source: 'review',
      previousIntervalDays: 1,
      nextIntervalDays: 2,
      previousPhase: 'learning',
      nextPhase: 'learning',
      consecutiveCorrectBefore: 0,
      consecutiveCorrectAfter: 1,
      nextReviewAt: result.progress.nextReviewAt,
    })
    expect(await getWordProgress('delay')).toEqual(result.progress)
    const delayLogs = await getReviewLogsByWordId('delay')
    expect(delayLogs).toHaveLength(1)
    expect(delayLogs[0]).toMatchObject({
      wordId: 'delay',
      result: 'good',
      nextIntervalDays: 2,
    })
    expect((await getDailyStats(todayKey))?.wordsReviewed).toBe(1)
    expect((await getDailyStats(earlierKey))?.wordsLearned).toBe(2)
    expect((await getDailyStats(earlierKey))?.wordsReviewed).toBe(0)

    await expect(submitReviewAnswer('delay', correctAnswer, NOW)).rejects.toThrow(
      '这个单词还没到复习时间',
    )
    expect(await db.reviewLogs.count()).toBe(1)
    expect((await getDailyStats(todayKey))?.wordsReviewed).toBe(1)

    const wrongResult = await submitReviewAnswer('menu', '完全无关的释义', NOW)
    expect(wrongResult.isCorrect).toBe(false)
    expect(wrongResult.progress).toMatchObject({
      wordId: 'menu',
      phase: 'learning',
      consecutiveCorrect: 0,
      easeFactor: 2.2,
      lapses: 1,
      correctCount: 0,
      wrongCount: 1,
      lastReviewedAt: NOW.toISOString(),
      lastSource: 'review',
    })
    expect(wrongResult.progress.intervalDays).toBeCloseTo(FORGOT_SHORT_INTERVAL_DAYS, 10)
    expect(new Date(wrongResult.progress.nextReviewAt).getTime() - NOW.getTime()).toBe(
      10 * 60 * 1000,
    )
    expect(wrongResult.log).toMatchObject({
      wordId: 'menu',
      result: 'forgot',
      source: 'review',
      previousIntervalDays: 1,
      nextIntervalDays: FORGOT_SHORT_INTERVAL_DAYS,
      previousPhase: 'learning',
      nextPhase: 'learning',
      consecutiveCorrectBefore: 0,
      consecutiveCorrectAfter: 0,
      nextReviewAt: wrongResult.progress.nextReviewAt,
    })
    expect(await getWordProgress('menu')).toEqual(wrongResult.progress)
    expect(await getReviewLogsByWordId('menu')).toHaveLength(1)
    expect((await getDailyStats(todayKey))?.wordsReviewed).toBe(2)
    expect(isWordDue(wrongResult.progress, NOW)).toBe(false)
    expect(isWordDue(wrongResult.progress, new Date(NOW.getTime() + 11 * 60 * 1000))).toBe(true)

    await expect(submitReviewAnswer('order', '任意答案', NOW)).rejects.toThrow(
      '这个单词还没有学习记录',
    )
    await expect(submitReviewAnswer('missing-word', '任意答案', NOW)).rejects.toThrow('单词不存在')
    expect(await db.reviewLogs.count()).toBe(2)
    expect((await getDailyStats(todayKey))?.wordsReviewed).toBe(2)
  })

  it('已掌握单词到期后进入待复习：答对保持已掌握并延长间隔，日志完整记录', async () => {
    const earlier = new Date(NOW.getTime() - 20 * DAY_MS)
    await setWordPhase('colleague', 'mastered', earlier)
    const before = await getWordProgress('colleague')
    expect(before).toMatchObject({
      phase: 'mastered',
      intervalDays: 15,
      consecutiveCorrect: 4,
    })
    expect(getWordDisplayStatus(before ?? undefined, NOW)).toBe('due')

    const overview = await loadReviewOverview(NOW)
    expect(overview.dueItems.map((item) => item.word.id)).toEqual(['colleague'])
    expect(overview.nextReviewAt).toBeNull()

    const correctAnswer = getReviewDefinition(requireWord('colleague'))
    const result = await submitReviewAnswer('colleague', correctAnswer, NOW)
    expect(result.isCorrect).toBe(true)
    expect(result.previousProgress.phase).toBe('mastered')
    expect(result.progress).toMatchObject({
      wordId: 'colleague',
      phase: 'mastered',
      consecutiveCorrect: 5,
      intervalDays: 38,
      easeFactor: 2.5,
      correctCount: 1,
      wrongCount: 0,
      lastReviewedAt: NOW.toISOString(),
      lastSource: 'review',
      nextReviewAt: daysFrom(NOW, 38).toISOString(),
    })
    expect(result.log).toMatchObject({
      result: 'good',
      previousIntervalDays: 15,
      nextIntervalDays: 38,
      previousPhase: 'mastered',
      nextPhase: 'mastered',
      consecutiveCorrectBefore: 4,
      consecutiveCorrectAfter: 5,
    })
    expect(await getReviewLogsByWordId('colleague')).toHaveLength(1)
    expect((await getDailyStats(toLocalDateKey(NOW)))?.wordsReviewed).toBe(1)
  })

  it('手动标记掌握状态只重设基础间隔与连续基数，不写复习日志、不计入已复习数', async () => {
    await setWordPhase('snack', 'familiar', NOW)
    let progress = await getWordProgress('snack')
    expect(progress).toMatchObject({
      phase: 'familiar',
      intervalDays: 4,
      consecutiveCorrect: 2,
      nextReviewAt: daysFrom(NOW, 4).toISOString(),
    })
    expect(progress?.lastReviewedAt).toBeUndefined()
    expect(await db.reviewLogs.count()).toBe(0)
    expect((await getDailyStats(toLocalDateKey(NOW)))?.wordsLearned).toBe(1)
    expect((await getDailyStats(toLocalDateKey(NOW)))?.wordsReviewed).toBe(0)

    const later = new Date(NOW.getTime() + 60_000)
    await setWordPhase('snack', 'mastered', later)
    progress = await getWordProgress('snack')
    expect(progress).toMatchObject({
      phase: 'mastered',
      intervalDays: 15,
      consecutiveCorrect: 4,
      nextReviewAt: daysFrom(later, 15).toISOString(),
    })
    expect(progress?.lastReviewedAt).toBeUndefined()
    expect(await db.reviewLogs.count()).toBe(0)
    expect((await getDailyStats(toLocalDateKey(NOW)))?.wordsReviewed).toBe(0)

    const repeated = await setWordPhase('snack', 'mastered', new Date(later.getTime() + 60_000))
    expect(repeated.lastStudiedAt).toBe(later.toISOString())
    expect(repeated.nextReviewAt).toBe(daysFrom(later, 15).toISOString())
    expect(await db.reviewLogs.count()).toBe(0)
  })
})

// 引用并验证所有题目池来源都来自真实词库数据，避免测试误判定
describe('复习题目使用的真实词库', () => {
  it('真实词库可以支撑 4 项中文释义选项', () => {
    const words = getAllWords()
    expect(words.length).toBeGreaterThanOrEqual(4)
    const question = buildReviewQuestion(words[0] as Word, words, () => 0.25)
    expect(question.options).toHaveLength(4)
    expect(question.options[question.correctIndex]).toBe(getReviewDefinition(words[0] as Word))
  })
})
