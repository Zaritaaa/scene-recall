import { getDataAccess } from '@/data'
import {
  DEFAULT_EASE_FACTOR,
  getNextReviewAt,
  getWordDisplayStatus,
  INITIAL_REVIEW_INTERVAL_DAYS,
  isWordDue,
  PHASE_CONSECUTIVE_BASE,
} from '@/services/review'
import { calculateWordbookProgress, toLocalDateKey } from '@/services/stats'
import type { Scene, Word, Wordbook } from '@/types/content'
import type { UserWordProgress, WordPhase } from '@/types/progress'
import type {
  MyWordItem,
  MyWordsFilter,
  RelatedScene,
  StudyWordData,
  WordbookOverview,
} from '@/types/vocabulary'

export { getWordDisplayStatus, INITIAL_REVIEW_INTERVAL_DAYS }

export const WORD_PHASE_LABELS: Record<WordPhase, string> = {
  learning: '学习中',
  familiar: '基本掌握',
  mastered: '已掌握',
}

export const WORD_PHASE_OPTIONS: readonly WordPhase[] = ['learning', 'familiar', 'mastered']

/**
 * 首次产生学习记录（首次收藏或首次标记掌握状态）时创建。
 * 同一天重复操作不会重复计数，每日新词 +1 由仓储层在同一事务内完成。
 */
export function createWordProgress(
  wordId: string,
  phase: WordPhase,
  now: Date = new Date(),
  isFavorite = false,
): UserWordProgress {
  const timestamp = now.toISOString()
  const intervalDays = INITIAL_REVIEW_INTERVAL_DAYS[phase]
  return {
    wordId,
    phase,
    isFavorite,
    ...(isFavorite ? { favoritedAt: timestamp } : {}),
    firstLearnedAt: timestamp,
    lastStudiedAt: timestamp,
    nextReviewAt: getNextReviewAt(now, intervalDays),
    intervalDays,
    easeFactor: DEFAULT_EASE_FACTOR,
    consecutiveCorrect: PHASE_CONSECUTIVE_BASE[phase],
    lapses: 0,
    correctCount: 0,
    wrongCount: 0,
    lastSource: 'wordbook',
  }
}

/** 切换收藏状态：取消收藏保留学习进度，重新收藏恢复收藏标记 */
export function applyFavoriteChange(
  wordId: string,
  existing: UserWordProgress | undefined,
  isFavorite: boolean,
  now: Date = new Date(),
): UserWordProgress | null {
  if (!existing) {
    return isFavorite ? createWordProgress(wordId, 'learning', now, true) : null
  }
  if (existing.isFavorite === isFavorite) return existing

  const timestamp = now.toISOString()
  if (isFavorite) {
    return { ...existing, isFavorite: true, favoritedAt: existing.favoritedAt ?? timestamp }
  }
  const next = { ...existing, isFavorite: false }
  delete next.favoritedAt
  return next
}

/** 手动更新掌握状态：按阶段重设基础间隔与连续答对基数，不写入复习日志 */
export function updateProgressForPhase(
  existing: UserWordProgress,
  phase: WordPhase,
  now: Date = new Date(),
): UserWordProgress {
  if (existing.phase === phase) return existing
  const intervalDays = INITIAL_REVIEW_INTERVAL_DAYS[phase]
  return {
    ...existing,
    phase,
    lastStudiedAt: now.toISOString(),
    nextReviewAt: getNextReviewAt(now, intervalDays),
    intervalDays,
    consecutiveCorrect: PHASE_CONSECUTIVE_BASE[phase],
    lastSource: 'wordbook',
  }
}

async function requireWord(wordId: string): Promise<Word> {
  const word = await getDataAccess().content.words.getById(wordId)
  if (!word) throw new Error(`单词不存在：${wordId}`)
  return word
}

export async function setWordFavorite(
  wordId: string,
  isFavorite: boolean,
  now: Date = new Date(),
): Promise<UserWordProgress | null> {
  const { user } = getDataAccess()
  await requireWord(wordId)
  const existing = await user.userWords.getById(wordId)
  const next = applyFavoriteChange(wordId, existing, isFavorite, now)
  if (!next) return null
  if (next === existing) return existing
  await user.userWords.save(next, existing ? {} : { countNewWordDateKey: toLocalDateKey(now) })
  return next
}

export async function setWordPhase(
  wordId: string,
  phase: WordPhase,
  now: Date = new Date(),
): Promise<UserWordProgress> {
  const { user } = getDataAccess()
  await requireWord(wordId)
  const existing = await user.userWords.getById(wordId)
  const next = existing
    ? updateProgressForPhase(existing, phase, now)
    : createWordProgress(wordId, phase, now)
  if (existing && next === existing) return existing
  await user.userWords.save(next, existing ? {} : { countNewWordDateKey: toLocalDateKey(now) })
  return next
}

export function buildWordbookOverviews(
  wordbooks: readonly Wordbook[],
  activeWordbookId: string | null,
  progressList: readonly UserWordProgress[],
): WordbookOverview[] {
  return wordbooks.map((wordbook) => ({
    id: wordbook.id,
    name: wordbook.name,
    description: wordbook.description,
    isActive: wordbook.id === activeWordbookId,
    ...calculateWordbookProgress(wordbook, progressList),
  }))
}

export async function loadWordbookOverviewData(): Promise<{
  overviews: WordbookOverview[]
  activeWordbookId: string | null
}> {
  const { content, user } = getDataAccess()
  const [profile, progressList, wordbooks] = await Promise.all([
    user.profile.get(),
    user.userWords.list(),
    content.wordbooks.list(),
  ])
  const activeWordbookId = profile?.activeWordbookId ?? null
  return {
    overviews: buildWordbookOverviews(wordbooks, activeWordbookId, progressList),
    activeWordbookId,
  }
}

export function toRelatedScene(scene: Scene): RelatedScene {
  return {
    id: scene.id,
    name: scene.name,
    nameZh: scene.nameZh,
    coverImage: scene.coverImage,
    themeColor: scene.themeColor,
  }
}

/** 汇总单词自身与例句标注的场景，只返回当前已开放场景，按学习路径排序 */
export function getRelatedScenes(word: Word, scenes: readonly Scene[]): RelatedScene[] {
  const sceneIds = new Set<string>(word.sceneIds)
  for (const example of word.examples) {
    if (example.sceneId) sceneIds.add(example.sceneId)
  }
  return scenes
    .filter((scene) => scene.status === 'available' && sceneIds.has(scene.id))
    .sort((a, b) => a.order - b.order)
    .map(toRelatedScene)
}

/**
 * 决定打开学习页时的单词位置：优先 URL 指定的单词；
 * 否则从第一个未学习的单词开始，全部已学则从第一个未掌握的单词开始。
 */
export function resolveWordIndex(
  words: readonly Word[],
  requestedWordId: string | null,
  progressList: readonly UserWordProgress[],
  now: Date = new Date(),
): number {
  if (words.length === 0) return 0
  if (requestedWordId) {
    const requestedIndex = words.findIndex((word) => word.id === requestedWordId)
    if (requestedIndex >= 0) return requestedIndex
  }

  const progressByWordId = new Map(progressList.map((progress) => [progress.wordId, progress]))
  const firstUnlearned = words.findIndex((word) => !progressByWordId.has(word.id))
  if (firstUnlearned >= 0) return firstUnlearned

  const firstNotMastered = words.findIndex((word) => {
    const progress = progressByWordId.get(word.id)
    return progress ? getWordDisplayStatus(progress, now) !== 'mastered' : true
  })
  return firstNotMastered >= 0 ? firstNotMastered : 0
}

export type WordStudyState =
  { status: 'no-wordbook' } | { status: 'empty' } | { status: 'ready'; data: StudyWordData }

export async function loadWordStudyState(
  activeWordbookId: string | null,
  requestedWordId: string | null,
  now: Date = new Date(),
): Promise<WordStudyState> {
  if (!activeWordbookId) return { status: 'no-wordbook' }
  const { content, user } = getDataAccess()
  const wordbook = await content.wordbooks.getById(activeWordbookId)
  if (!wordbook) return { status: 'no-wordbook' }

  const words = await content.words.getByIds(wordbook.wordIds)
  if (words.length === 0) return { status: 'empty' }

  const [progressList, availableScenes] = await Promise.all([
    user.userWords.listByIds(wordbook.wordIds),
    content.scenarios.listAvailable(),
  ])
  const index = resolveWordIndex(words, requestedWordId, progressList, now)
  const word = words[index]
  if (!word) return { status: 'empty' }

  const progress = progressList.find((item) => item.wordId === word.id) ?? null
  return {
    status: 'ready',
    data: {
      wordbook,
      word,
      index,
      total: words.length,
      progress,
      displayStatus: getWordDisplayStatus(progress, now),
      isFavorite: progress?.isFavorite ?? false,
      relatedScenes: getRelatedScenes(word, availableScenes),
      prevWordId: words[index - 1]?.id ?? null,
      nextWordId: words[index + 1]?.id ?? null,
    },
  }
}

export async function loadActiveWordStudyState(
  requestedWordId: string | null,
  now: Date = new Date(),
): Promise<WordStudyState> {
  const profile = await getDataAccess().user.profile.get()
  return loadWordStudyState(profile?.activeWordbookId ?? null, requestedWordId, now)
}

function getFavoriteSortTime(progress: UserWordProgress): number {
  const time = new Date(progress.favoritedAt ?? progress.lastStudiedAt).getTime()
  return Number.isNaN(time) ? 0 : time
}

/** 组装我的单词本条目：只保留收藏中的单词，最近收藏在前，同一单词只有一条 */
export function buildMyWordItems(
  progressList: readonly UserWordProgress[],
  lookupWord: (wordId: string) => Word | undefined,
  scenes: readonly Scene[],
  now: Date = new Date(),
): MyWordItem[] {
  const items: MyWordItem[] = []
  for (const progress of progressList) {
    if (!progress.isFavorite) continue
    const word = lookupWord(progress.wordId)
    if (!word) continue
    items.push({
      word,
      progress,
      displayStatus: getWordDisplayStatus(progress, now),
      isDue: isWordDue(progress, now),
      relatedScenes: getRelatedScenes(word, scenes),
    })
  }
  return items.sort((a, b) => getFavoriteSortTime(b.progress) - getFavoriteSortTime(a.progress))
}

export async function loadMyWords(now: Date = new Date()): Promise<MyWordItem[]> {
  const { content, user } = getDataAccess()
  const [favorites, availableScenes] = await Promise.all([
    user.userWords.listFavorites(),
    content.scenarios.listAvailable(),
  ])
  const words = await content.words.getByIds(favorites.map((progress) => progress.wordId))
  const wordById = new Map(words.map((word) => [word.id, word]))
  return buildMyWordItems(favorites, (wordId) => wordById.get(wordId), availableScenes, now)
}

export interface MyWordsFilterOptions {
  filter: MyWordsFilter
  query: string
}

/** 搜索英文单词、中文释义与常用搭配；已掌握筛选包含“基本掌握 + 已掌握” */
export function filterMyWordItems(
  items: readonly MyWordItem[],
  options: MyWordsFilterOptions,
): MyWordItem[] {
  const keyword = options.query.trim().toLowerCase()
  return items.filter((item) => {
    if (options.filter === 'due' && !item.isDue) return false
    if (
      options.filter === 'mastered' &&
      item.displayStatus !== 'familiar' &&
      item.displayStatus !== 'mastered'
    ) {
      return false
    }
    if (!keyword) return true
    const haystack = [
      item.word.text,
      ...item.word.meanings.map((meaning) => meaning.definition),
      ...item.word.collocations,
    ]
      .join(' ')
      .toLowerCase()
    return haystack.includes(keyword)
  })
}
