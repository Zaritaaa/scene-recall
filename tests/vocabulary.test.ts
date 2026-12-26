import 'fake-indexeddb/auto'
import { afterAll, beforeEach, describe, expect, it } from 'vitest'
import { db } from '@/data/db/database'
import {
  getWordById,
  getWordbookById,
  getWordsByIds,
  listAvailableScenes,
  listWordbooks,
} from '@/data/repositories/content-repository'
import { completeOnboarding, getProfile } from '@/data/repositories/profile-repository'
import { getDailyStats, getWordProgressByIds } from '@/data/repositories/stats-repository'
import { getFavoriteWordProgress, getWordProgress } from '@/data/repositories/vocabulary-repository'
import { saveActiveWordbook } from '@/services/learning-plan'
import { toLocalDateKey } from '@/services/stats'
import {
  applyFavoriteChange,
  buildMyWordItems,
  buildWordbookOverviews,
  createWordProgress,
  filterMyWordItems,
  getRelatedScenes,
  getWordDisplayStatus,
  INITIAL_REVIEW_INTERVAL_DAYS,
  loadActiveWordStudyState,
  loadMyWords,
  loadWordStudyState,
  loadWordbookOverviewData,
  resolveWordIndex,
  setWordFavorite,
  setWordPhase,
  updateProgressForPhase,
} from '@/services/vocabulary'
import type { Word } from '@/types/content'
import type { UserWordProgress, WordPhase } from '@/types/progress'

const DAY_MS = 24 * 60 * 60 * 1000
const NOW = new Date(2026, 11, 25, 10, 0, 0)

function daysFrom(base: Date, days: number): Date {
  return new Date(base.getTime() + days * DAY_MS)
}

function requireWord(wordId: string): Word {
  const word = getWordById(wordId)
  if (!word) throw new Error(`测试数据缺少单词：${wordId}`)
  return word
}

function makeProgress(
  overrides: Partial<UserWordProgress> & Pick<UserWordProgress, 'wordId'>,
): UserWordProgress {
  const timestamp = NOW.toISOString()
  return {
    phase: 'learning',
    isFavorite: false,
    firstLearnedAt: timestamp,
    lastStudiedAt: timestamp,
    nextReviewAt: daysFrom(NOW, 1).toISOString(),
    intervalDays: 1,
    easeFactor: 2.5,
    consecutiveCorrect: 0,
    lapses: 0,
    correctCount: 0,
    wrongCount: 0,
    ...overrides,
  }
}

describe('词汇学习规则', () => {
  it('首次记录按掌握状态设置基础间隔（1 / 4 / 15 天）与连续答对基数', () => {
    expect(INITIAL_REVIEW_INTERVAL_DAYS).toEqual({ learning: 1, familiar: 4, mastered: 15 })

    const cases: { phase: WordPhase; consecutiveBase: number }[] = [
      { phase: 'learning', consecutiveBase: 0 },
      { phase: 'familiar', consecutiveBase: 2 },
      { phase: 'mastered', consecutiveBase: 4 },
    ]
    for (const { phase, consecutiveBase } of cases) {
      const record = createWordProgress('delay', phase, NOW)
      const expectedDays = INITIAL_REVIEW_INTERVAL_DAYS[phase]
      expect(record.phase).toBe(phase)
      expect(record.intervalDays).toBe(expectedDays)
      expect(record.nextReviewAt).toBe(daysFrom(NOW, expectedDays).toISOString())
      expect(record.firstLearnedAt).toBe(NOW.toISOString())
      expect(record.lastStudiedAt).toBe(NOW.toISOString())
      expect(record.lastReviewedAt).toBeUndefined()
      expect(record.isFavorite).toBe(false)
      expect(record.favoritedAt).toBeUndefined()
      expect(record.easeFactor).toBe(2.5)
      expect(record.consecutiveCorrect).toBe(consecutiveBase)
      expect(record.lapses).toBe(0)
      expect(record.correctCount).toBe(0)
      expect(record.wrongCount).toBe(0)
      expect(record.lastSource).toBe('wordbook')
    }

    const favoriteRecord = createWordProgress('delay', 'learning', NOW, true)
    expect(favoriteRecord.isFavorite).toBe(true)
    expect(favoriteRecord.favoritedAt).toBe(NOW.toISOString())
  })

  it('收藏状态切换：首次收藏创建记录，取消收藏保留进度，重复操作不改变记录', () => {
    expect(applyFavoriteChange('delay', undefined, false, NOW)).toBeNull()

    const first = applyFavoriteChange('delay', undefined, true, NOW)
    expect(first).not.toBeNull()
    expect(first).toMatchObject({
      wordId: 'delay',
      phase: 'learning',
      isFavorite: true,
      favoritedAt: NOW.toISOString(),
      intervalDays: 1,
    })

    const later = daysFrom(NOW, 1)
    const unfavorited = applyFavoriteChange('delay', first ?? undefined, false, later)
    expect(unfavorited).not.toBeNull()
    expect(unfavorited?.isFavorite).toBe(false)
    expect(unfavorited?.favoritedAt).toBeUndefined()
    expect(unfavorited?.firstLearnedAt).toBe(first?.firstLearnedAt)
    expect(unfavorited?.nextReviewAt).toBe(first?.nextReviewAt)

    expect(applyFavoriteChange('delay', unfavorited ?? undefined, false, later)).toBe(unfavorited)
    expect(applyFavoriteChange('delay', first ?? undefined, true, later)).toBe(first)

    const refavorited = applyFavoriteChange('delay', unfavorited ?? undefined, true, later)
    expect(refavorited?.isFavorite).toBe(true)
    expect(refavorited?.favoritedAt).toBe(later.toISOString())
    expect(refavorited?.phase).toBe('learning')
  })

  it('更新掌握状态会重设基础间隔与连续答对基数；同一状态不产生新记录', () => {
    const record = createWordProgress('delay', 'learning', NOW)
    const later = daysFrom(NOW, 1)

    expect(updateProgressForPhase(record, 'learning', later)).toBe(record)

    const familiar = updateProgressForPhase(record, 'familiar', later)
    expect(familiar.phase).toBe('familiar')
    expect(familiar.intervalDays).toBe(4)
    expect(familiar.consecutiveCorrect).toBe(2)
    expect(familiar.nextReviewAt).toBe(daysFrom(later, 4).toISOString())
    expect(familiar.lastStudiedAt).toBe(later.toISOString())
    expect(familiar.lastReviewedAt).toBeUndefined()
    expect(familiar.firstLearnedAt).toBe(record.firstLearnedAt)

    const masteredLater = daysFrom(NOW, 2)
    const mastered = updateProgressForPhase(familiar, 'mastered', masteredLater)
    expect(mastered.phase).toBe('mastered')
    expect(mastered.intervalDays).toBe(15)
    expect(mastered.consecutiveCorrect).toBe(4)
    expect(mastered.nextReviewAt).toBe(daysFrom(masteredLater, 15).toISOString())
  })

  it('展示状态推导：未学习无记录，任意已学状态到期都变为待复习', () => {
    expect(getWordDisplayStatus(null, NOW)).toBe('new')
    expect(getWordDisplayStatus(undefined, NOW)).toBe('new')
    expect(getWordDisplayStatus(createWordProgress('delay', 'learning', NOW), NOW)).toBe('learning')

    const past = daysFrom(NOW, -1).toISOString()
    const future = daysFrom(NOW, 15).toISOString()

    expect(
      getWordDisplayStatus(
        makeProgress({ wordId: 'w1', phase: 'learning', nextReviewAt: past }),
        NOW,
      ),
    ).toBe('due')
    expect(
      getWordDisplayStatus(
        makeProgress({ wordId: 'w2', phase: 'familiar', nextReviewAt: past }),
        NOW,
      ),
    ).toBe('due')
    expect(
      getWordDisplayStatus(
        makeProgress({ wordId: 'w3', phase: 'familiar', nextReviewAt: future }),
        NOW,
      ),
    ).toBe('familiar')
    expect(
      getWordDisplayStatus(
        makeProgress({ wordId: 'w4', phase: 'mastered', nextReviewAt: past }),
        NOW,
      ),
    ).toBe('due')
    expect(
      getWordDisplayStatus(
        makeProgress({ wordId: 'w5', phase: 'mastered', nextReviewAt: future }),
        NOW,
      ),
    ).toBe('mastered')
  })

  it('关联场景：多场景单词按学习路径排序，未关联单词返回空数组', () => {
    const scenes = listAvailableScenes()

    const delayScenes = getRelatedScenes(requireWord('delay'), scenes)
    expect(delayScenes.map((scene) => scene.id)).toEqual(['coffee-shop', 'airport'])
    expect(delayScenes[0]?.nameZh).toBe('咖啡店')
    expect(delayScenes[0]?.coverImage).toBe('/images/scenes/coffee-shop.jpg')

    expect(getRelatedScenes(requireWord('deadline'), scenes)).toEqual([])
    expect(getRelatedScenes(requireWord('data'), scenes)).toEqual([])
  })

  it('词书概览：完成度与掌握率分开统计，共享单词不会重复计数', () => {
    const progressList = [
      makeProgress({ wordId: 'delay', phase: 'learning' }),
      makeProgress({ wordId: 'deadline', phase: 'familiar' }),
      makeProgress({ wordId: 'colleague', phase: 'mastered' }),
      makeProgress({ wordId: 'accommodation', phase: 'learning' }),
    ]
    const overviews = buildWordbookOverviews(listWordbooks(), 'cet4', progressList)

    expect(overviews.map((item) => item.id)).toEqual(['cet4', 'cet6', 'ielts'])
    const cet4 = overviews.find((item) => item.id === 'cet4')
    const cet6 = overviews.find((item) => item.id === 'cet6')
    const ielts = overviews.find((item) => item.id === 'ielts')

    expect(cet4).toMatchObject({
      name: 'CET-4 核心词汇',
      isActive: true,
      totalWords: 30,
      learnedWords: 3,
      masteredWords: 2,
      completionRate: 10,
    })
    expect(cet4?.masteryRate).toBeCloseTo((2 / 30) * 100, 5)

    // accommodation 同时出现在 CET-6 与 IELTS 中，但只贡献同一条学习记录
    expect(cet6).toMatchObject({
      isActive: false,
      totalWords: 30,
      learnedWords: 1,
      masteredWords: 0,
    })
    expect(ielts).toMatchObject({
      isActive: false,
      totalWords: 30,
      learnedWords: 1,
      masteredWords: 0,
    })
    expect(cet6?.completionRate).toBeCloseTo((1 / 30) * 100, 5)
    expect(ielts?.completionRate).toBeCloseTo((1 / 30) * 100, 5)

    const totalUnique = new Set(progressList.map((item) => item.wordId)).size
    expect(totalUnique).toBe(4)
  })

  it('resolveWordIndex：优先指定单词，其次首个未学习，再到首个未掌握，全部掌握回到开头', () => {
    const wordbook = getWordbookById('cet4')
    if (!wordbook) throw new Error('测试数据缺少 CET-4 词书')
    const words = getWordsByIds(wordbook.wordIds)
    expect(words).toHaveLength(30)

    expect(resolveWordIndex(words, null, [], NOW)).toBe(0)
    expect(resolveWordIndex(words, words[5]?.id ?? null, [], NOW)).toBe(5)
    expect(resolveWordIndex(words, 'missing-word', [], NOW)).toBe(0)

    const firstWord = words[0]
    const secondWord = words[1]
    if (!firstWord || !secondWord) throw new Error('CET-4 词书缺少测试单词')

    const partial = [
      makeProgress({ wordId: firstWord.id, phase: 'learning' }),
      makeProgress({ wordId: secondWord.id, phase: 'mastered' }),
    ]
    expect(resolveWordIndex(words, null, partial, NOW)).toBe(2)

    const allLearned = words.map((word, index) =>
      makeProgress({
        wordId: word.id,
        phase: index === 3 ? 'familiar' : 'mastered',
      }),
    )
    expect(resolveWordIndex(words, null, allLearned, NOW)).toBe(3)

    const allMastered = words.map((word) => makeProgress({ wordId: word.id, phase: 'mastered' }))
    expect(resolveWordIndex(words, null, allMastered, NOW)).toBe(0)
  })

  it('我的单词本筛选：全部 / 待复习 / 已掌握，支持英文、释义与搭配搜索', () => {
    const scenes = listAvailableScenes()
    const progressList = [
      makeProgress({
        wordId: 'delay',
        phase: 'learning',
        isFavorite: true,
        favoritedAt: daysFrom(NOW, -3).toISOString(),
        nextReviewAt: daysFrom(NOW, -1).toISOString(),
      }),
      makeProgress({
        wordId: 'menu',
        phase: 'familiar',
        isFavorite: true,
        favoritedAt: daysFrom(NOW, -2).toISOString(),
        nextReviewAt: daysFrom(NOW, 2).toISOString(),
      }),
      makeProgress({
        wordId: 'colleague',
        phase: 'mastered',
        isFavorite: true,
        favoritedAt: daysFrom(NOW, -1).toISOString(),
        nextReviewAt: daysFrom(NOW, -1).toISOString(),
      }),
      makeProgress({ wordId: 'order', phase: 'learning', isFavorite: false }),
    ]

    const items = buildMyWordItems(progressList, getWordById, scenes, NOW)
    expect(items.map((item) => item.word.id)).toEqual(['colleague', 'menu', 'delay'])
    expect(items.map((item) => item.displayStatus)).toEqual(['due', 'familiar', 'due'])
    expect(items.map((item) => item.isDue)).toEqual([true, false, true])
    expect(items.find((item) => item.word.id === 'colleague')?.progress.phase).toBe('mastered')
    expect(
      items.find((item) => item.word.id === 'delay')?.relatedScenes.map((scene) => scene.id),
    ).toEqual(['coffee-shop', 'airport'])
    expect(items.find((item) => item.word.id === 'colleague')?.relatedScenes).toEqual([])

    expect(
      filterMyWordItems(items, { filter: 'all', query: '' }).map((item) => item.word.id),
    ).toEqual(['colleague', 'menu', 'delay'])
    expect(
      filterMyWordItems(items, { filter: 'due', query: '' }).map((item) => item.word.id),
    ).toEqual(['colleague', 'delay'])
    expect(
      filterMyWordItems(items, { filter: 'mastered', query: '' }).map((item) => item.word.id),
    ).toEqual(['menu'])
    expect(
      filterMyWordItems(items, { filter: 'all', query: '延误' }).map((item) => item.word.id),
    ).toEqual(['delay'])
    expect(
      filterMyWordItems(items, { filter: 'all', query: '  FLIGHT ' }).map((item) => item.word.id),
    ).toEqual(['delay'])
    expect(
      filterMyWordItems(items, { filter: 'all', query: 'colleague' }).map((item) => item.word.id),
    ).toEqual(['colleague'])
    expect(filterMyWordItems(items, { filter: 'due', query: 'menu' })).toEqual([])
    expect(filterMyWordItems(items, { filter: 'all', query: '不存在的词' })).toEqual([])
  })
})

describe('词汇学习数据（IndexedDB）', () => {
  beforeEach(async () => {
    if (!db.isOpen()) await db.open()
    await Promise.all(db.tables.map((table) => table.clear()))
  })

  afterAll(async () => {
    db.close()
    await db.delete()
  })

  it('首次收藏创建唯一学习记录并计入今日新词，之后操作不重复计数，刷新重开后仍然保留', async () => {
    const first = await setWordFavorite('delay', true, NOW)
    expect(first).toMatchObject({
      wordId: 'delay',
      phase: 'learning',
      isFavorite: true,
      favoritedAt: NOW.toISOString(),
      intervalDays: 1,
    })
    expect((await getDailyStats(toLocalDateKey(NOW)))?.wordsLearned).toBe(1)

    const later = daysFrom(NOW, 1)
    const familiar = await setWordPhase('delay', 'familiar', later)
    expect(familiar.phase).toBe('familiar')
    expect(familiar.intervalDays).toBe(4)
    expect(familiar.consecutiveCorrect).toBe(2)
    expect(familiar.nextReviewAt).toBe(daysFrom(later, 4).toISOString())
    expect(await db.wordProgress.count()).toBe(1)
    expect((await getDailyStats(toLocalDateKey(NOW)))?.wordsLearned).toBe(1)

    // 取消收藏保留学习进度，不删除记录也不影响新词计数
    await setWordFavorite('delay', false, later)
    const unfavorited = await getWordProgress('delay')
    expect(unfavorited).toMatchObject({ phase: 'familiar', isFavorite: false, intervalDays: 4 })
    expect(unfavorited?.favoritedAt).toBeUndefined()
    expect(await getFavoriteWordProgress()).toEqual([])
    expect((await getDailyStats(toLocalDateKey(NOW)))?.wordsLearned).toBe(1)

    // 重新收藏恢复收藏标记，不重复创建记录或计数
    const refavorited = await setWordFavorite('delay', true, later)
    expect(refavorited).toMatchObject({ phase: 'familiar', isFavorite: true })
    expect(refavorited?.favoritedAt).toBe(later.toISOString())
    expect(await db.wordProgress.count()).toBe(1)
    expect((await getDailyStats(toLocalDateKey(NOW)))?.wordsLearned).toBe(1)

    // 模拟刷新页面：关闭并重新打开数据库连接，数据仍在
    db.close()
    await db.open()
    const items = await loadMyWords(later)
    expect(items.map((item) => item.word.id)).toEqual(['delay'])
    expect(items[0]?.progress.phase).toBe('familiar')
    expect(items[0]?.displayStatus).toBe('familiar')
    expect((await getDailyStats(toLocalDateKey(NOW)))?.wordsLearned).toBe(1)
  })

  it('首次直接标记掌握状态也会创建记录并计入今日新词，重复同一状态不重复计数', async () => {
    const created = await setWordPhase('colleague', 'mastered', NOW)
    expect(created).toMatchObject({
      wordId: 'colleague',
      phase: 'mastered',
      isFavorite: false,
      intervalDays: 15,
      consecutiveCorrect: 4,
    })
    expect((await getDailyStats(toLocalDateKey(NOW)))?.wordsLearned).toBe(1)
    expect(await getFavoriteWordProgress()).toEqual([])
    expect(await loadMyWords(NOW)).toEqual([])

    const repeated = await setWordPhase('colleague', 'mastered', daysFrom(NOW, 1))
    expect(repeated.lastStudiedAt).toBe(NOW.toISOString())
    expect(repeated.nextReviewAt).toBe(daysFrom(NOW, 15).toISOString())
    expect(await db.wordProgress.count()).toBe(1)
    expect((await getDailyStats(toLocalDateKey(NOW)))?.wordsLearned).toBe(1)
  })

  it('跨词书共享单词只保留一条记录，词书概览分别统计，切换当前词书会保存到档案', async () => {
    await completeOnboarding({
      learningGoals: ['cet4', 'ielts'],
      englishLevel: 'cet4',
      activeWordbookId: 'cet4',
    })

    await setWordFavorite('destination', true, NOW) // CET-4 + IELTS 共享
    await setWordPhase('delay', 'mastered', new Date(NOW.getTime() + 1000)) // 仅 CET-4
    await setWordPhase('accommodation', 'familiar', new Date(NOW.getTime() + 2000)) // CET-6 + IELTS 共享

    expect(await db.wordProgress.count()).toBe(3)
    expect((await getDailyStats(toLocalDateKey(NOW)))?.wordsLearned).toBe(3)

    let overviewData = await loadWordbookOverviewData()
    expect(overviewData.activeWordbookId).toBe('cet4')
    expect(overviewData.overviews.map((item) => item.id)).toEqual(['cet4', 'cet6', 'ielts'])
    expect(overviewData.overviews.map((item) => item.isActive)).toEqual([true, false, false])

    const cet4 = overviewData.overviews.find((item) => item.id === 'cet4')
    const cet6 = overviewData.overviews.find((item) => item.id === 'cet6')
    const ielts = overviewData.overviews.find((item) => item.id === 'ielts')
    expect(cet4).toMatchObject({ totalWords: 30, learnedWords: 2, masteredWords: 1 })
    expect(cet6).toMatchObject({ totalWords: 30, learnedWords: 1, masteredWords: 1 })
    expect(ielts).toMatchObject({ totalWords: 30, learnedWords: 2, masteredWords: 1 })

    await saveActiveWordbook('ielts')
    expect((await getProfile())?.activeWordbookId).toBe('ielts')
    overviewData = await loadWordbookOverviewData()
    expect(overviewData.activeWordbookId).toBe('ielts')
    expect(overviewData.overviews.map((item) => item.isActive)).toEqual([false, false, true])

    await expect(saveActiveWordbook('not-exist')).rejects.toThrow('词书不存在')
    expect((await getProfile())?.activeWordbookId).toBe('ielts')
  })

  it('单词学习页数据：按当前词书定位未学习单词，支持 URL 指定、上一词/下一词与关联场景', async () => {
    expect(await loadActiveWordStudyState(null, NOW)).toEqual({ status: 'no-wordbook' })
    expect(await loadWordStudyState('not-exist', null, NOW)).toEqual({ status: 'no-wordbook' })

    await completeOnboarding({
      learningGoals: ['cet4'],
      englishLevel: 'cet4',
      activeWordbookId: 'cet4',
    })

    const initial = await loadActiveWordStudyState(null, NOW)
    if (initial.status !== 'ready') throw new Error('应返回可学习的单词状态')
    expect(initial.data.word.id).toBe('appointment')
    expect(initial.data.index).toBe(0)
    expect(initial.data.total).toBe(30)
    expect(initial.data.wordbook.id).toBe('cet4')
    expect(initial.data.progress).toBeNull()
    expect(initial.data.displayStatus).toBe('new')
    expect(initial.data.isFavorite).toBe(false)
    expect(initial.data.prevWordId).toBeNull()
    expect(initial.data.nextWordId).toBe('available')

    await setWordFavorite('appointment', true, NOW)
    const afterFirst = await loadActiveWordStudyState(null, NOW)
    if (afterFirst.status !== 'ready') throw new Error('应返回可学习的单词状态')
    expect(afterFirst.data.word.id).toBe('available')
    expect(afterFirst.data.index).toBe(1)
    expect(afterFirst.data.prevWordId).toBe('appointment')
    expect(afterFirst.data.nextWordId).toBe('board')

    const deadlineState = await loadActiveWordStudyState('deadline', NOW)
    if (deadlineState.status !== 'ready') throw new Error('应返回指定单词')
    expect(deadlineState.data.word.id).toBe('deadline')
    expect(deadlineState.data.index).toBe(7)
    expect(deadlineState.data.relatedScenes).toEqual([])
    expect(deadlineState.data.prevWordId).toBe('confirm')
    expect(deadlineState.data.nextWordId).toBe('delay')

    const delayState = await loadActiveWordStudyState('delay', NOW)
    if (delayState.status !== 'ready') throw new Error('应返回指定单词')
    expect(delayState.data.relatedScenes.map((scene) => scene.id)).toEqual([
      'coffee-shop',
      'airport',
    ])

    const fallback = await loadActiveWordStudyState('missing-word', NOW)
    if (fallback.status !== 'ready') throw new Error('URL 单词无效时应回退到未学习单词')
    expect(fallback.data.word.id).toBe('available')

    await saveActiveWordbook('ielts')
    const switched = await loadActiveWordStudyState(null, NOW)
    if (switched.status !== 'ready') throw new Error('切换词书后应返回可学习单词')
    expect(switched.data.wordbook.id).toBe('ielts')
    expect(switched.data.word.id).toBe('accommodation')
    expect(switched.data.total).toBe(30)

    const ieltsProgress = await getWordProgressByIds(['accommodation', 'destination'])
    expect(ieltsProgress).toEqual([])
  })

  it('我的单词本：只列出收藏单词，区分待复习与已掌握，取消收藏后保留学习进度', async () => {
    const threeDaysAgo = daysFrom(NOW, -3)
    const twoDaysAgo = daysFrom(NOW, -2)
    const oneHourAgo = new Date(NOW.getTime() - 60 * 60 * 1000)
    const halfHourAgo = new Date(NOW.getTime() - 30 * 60 * 1000)

    await setWordFavorite('delay', true, threeDaysAgo)
    await setWordFavorite('menu', true, twoDaysAgo)
    await setWordPhase('menu', 'familiar', oneHourAgo)
    await setWordFavorite('colleague', true, halfHourAgo)
    await setWordPhase('colleague', 'mastered', oneHourAgo)
    await setWordPhase('order', 'learning', oneHourAgo)

    const items = await loadMyWords(NOW)
    expect(items.map((item) => item.word.id)).toEqual(['colleague', 'menu', 'delay'])
    expect(items.map((item) => item.displayStatus)).toEqual(['mastered', 'familiar', 'due'])
    expect(items.map((item) => item.isDue)).toEqual([false, false, true])
    expect(items.find((item) => item.word.id === 'colleague')?.progress.consecutiveCorrect).toBe(4)
    expect(items.find((item) => item.word.id === 'menu')?.progress.consecutiveCorrect).toBe(2)
    expect(items.find((item) => item.word.id === 'delay')?.progress.consecutiveCorrect).toBe(0)
    expect(
      items.find((item) => item.word.id === 'delay')?.relatedScenes.map((scene) => scene.id),
    ).toEqual(['coffee-shop', 'airport'])
    expect(
      items.find((item) => item.word.id === 'menu')?.relatedScenes.map((scene) => scene.id),
    ).toEqual(['coffee-shop', 'restaurant'])

    expect(
      filterMyWordItems(items, { filter: 'due', query: '' }).map((item) => item.word.id),
    ).toEqual(['delay'])
    expect(
      filterMyWordItems(items, { filter: 'mastered', query: '' }).map((item) => item.word.id),
    ).toEqual(['colleague', 'menu'])

    const menuBefore = await getWordProgress('menu')
    await setWordFavorite('menu', false, NOW)
    const afterRemove = await loadMyWords(NOW)
    expect(afterRemove.map((item) => item.word.id)).toEqual(['colleague', 'delay'])

    const menuAfter = await getWordProgress('menu')
    expect(menuAfter).toMatchObject({
      phase: 'familiar',
      isFavorite: false,
      intervalDays: 4,
      nextReviewAt: menuBefore?.nextReviewAt,
      firstLearnedAt: menuBefore?.firstLearnedAt,
    })
    expect(menuAfter?.favoritedAt).toBeUndefined()
    expect(await db.wordProgress.count()).toBe(4)
  })
})
