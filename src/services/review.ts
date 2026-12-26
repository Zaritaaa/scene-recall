import { getDataAccess } from '@/data'
import { toLocalDateKey } from '@/services/stats'
import type { Word } from '@/types/content'
import type { ReviewLog, UserWordProgress, WordDisplayStatus, WordPhase } from '@/types/progress'
import type {
  ReviewOutcome,
  ReviewOverview,
  ReviewQueueItem,
  ReviewQueueSeed,
  ReviewQuestion,
  ReviewSubmissionResult,
} from '@/types/review'

const DAY_MS = 24 * 60 * 60 * 1000

export const DEFAULT_EASE_FACTOR = 2.5
export const MIN_EASE_FACTOR = 1.3
export const MASTERED_CONSECUTIVE_CORRECT = 4

/** 首次学习与手动标记掌握状态时的基础间隔（天）；自动复习会按表现动态调整 */
export const INITIAL_REVIEW_INTERVAL_DAYS: Record<WordPhase, number> = {
  learning: 1,
  familiar: 4,
  mastered: 15,
}

/** 手动标记掌握状态时对应的连续答对基数 */
export const PHASE_CONSECUTIVE_BASE: Record<WordPhase, number> = {
  learning: 0,
  familiar: 2,
  mastered: 4,
}

/** 短间隔：答错且原间隔不超过 1 天时，10 分钟后重试 */
export const FORGOT_SHORT_INTERVAL_DAYS = 10 / (24 * 60)

function roundTo2(value: number): number {
  return Math.round(value * 100) / 100
}

function getSafeInterval(intervalDays: number): number {
  return Number.isFinite(intervalDays) && intervalDays > 0 ? intervalDays : 1
}

export function getNextReviewAt(now: Date, intervalDays: number): string {
  return new Date(now.getTime() + Math.round(intervalDays * DAY_MS)).toISOString()
}

/** 待复习 = 任意已学状态到期（已掌握也会在长间隔后重新到期检查） */
export function isWordDue(
  progress: Pick<UserWordProgress, 'phase' | 'nextReviewAt'>,
  now: Date = new Date(),
): boolean {
  const nextReviewTime = new Date(progress.nextReviewAt).getTime()
  if (Number.isNaN(nextReviewTime)) return false
  return nextReviewTime <= now.getTime()
}

/** 展示态：未学习 = 无记录；待复习 = 到期；其余取存储态 */
export function getWordDisplayStatus(
  progress: UserWordProgress | null | undefined,
  now: Date = new Date(),
): WordDisplayStatus {
  if (!progress) return 'new'
  if (isWordDue(progress, now)) return 'due'
  return progress.phase
}

/**
 * 简化 SM-2 调度算法（纯函数，不读写数据库）。
 * - 答错：回到学习中，连续答对清零；原间隔 > 1 天重置为 1 天，否则 10 分钟后重试。
 * - 答对：连续答对 +1；前三次固定 2 / 4 / 7 天，从第 4 次起按上次间隔 × 难度系数延长（15–180 天）。
 * - 连续答对 4 次才进入“已掌握”；任何一次答错都会打断连续记录。
 */
export function scheduleReview(
  progress: UserWordProgress,
  outcome: ReviewOutcome,
  now: Date = new Date(),
): UserWordProgress {
  const timestamp = now.toISOString()
  const previousInterval = getSafeInterval(progress.intervalDays)

  if (outcome === 'wrong') {
    const nextIntervalDays = previousInterval > 1 ? 1 : FORGOT_SHORT_INTERVAL_DAYS
    return {
      ...progress,
      phase: 'learning',
      lastStudiedAt: timestamp,
      lastReviewedAt: timestamp,
      intervalDays: nextIntervalDays,
      nextReviewAt: getNextReviewAt(now, nextIntervalDays),
      easeFactor: roundTo2(Math.max(MIN_EASE_FACTOR, progress.easeFactor - 0.3)),
      consecutiveCorrect: 0,
      lapses: progress.lapses + 1,
      wrongCount: progress.wrongCount + 1,
      lastSource: 'review',
    }
  }

  const consecutiveCorrect = progress.consecutiveCorrect + 1
  const easeFactor = roundTo2(Math.min(DEFAULT_EASE_FACTOR, progress.easeFactor + 0.05))
  let intervalDays: number
  if (consecutiveCorrect === 1) {
    intervalDays = 2
  } else if (consecutiveCorrect === 2) {
    intervalDays = 4
  } else if (consecutiveCorrect === 3) {
    intervalDays = 7
  } else {
    intervalDays = Math.min(180, Math.max(15, Math.round(previousInterval * easeFactor)))
  }
  const phase: WordPhase =
    consecutiveCorrect >= MASTERED_CONSECUTIVE_CORRECT
      ? 'mastered'
      : consecutiveCorrect >= 2
        ? 'familiar'
        : 'learning'

  return {
    ...progress,
    phase,
    lastStudiedAt: timestamp,
    lastReviewedAt: timestamp,
    intervalDays,
    nextReviewAt: getNextReviewAt(now, intervalDays),
    easeFactor,
    consecutiveCorrect,
    correctCount: progress.correctCount + 1,
    lastSource: 'review',
  }
}

export function createReviewLog(
  previous: UserWordProgress,
  next: UserWordProgress,
  isCorrect: boolean,
  now: Date = new Date(),
): Omit<ReviewLog, 'id'> {
  return {
    wordId: previous.wordId,
    reviewedAt: now.toISOString(),
    result: isCorrect ? 'good' : 'forgot',
    source: 'review',
    previousIntervalDays: getSafeInterval(previous.intervalDays),
    nextIntervalDays: next.intervalDays,
    previousPhase: previous.phase,
    nextPhase: next.phase,
    consecutiveCorrectBefore: previous.consecutiveCorrect,
    consecutiveCorrectAfter: next.consecutiveCorrect,
    nextReviewAt: next.nextReviewAt,
  }
}

/** 把间隔天数格式化成用户可读文本（如“10 分钟”“12 小时”“7 天”） */
export function formatReviewInterval(intervalDays: number): string {
  const safeDays = getSafeInterval(intervalDays)
  const minutes = safeDays * 24 * 60
  if (minutes < 60) return `${Math.round(minutes)} 分钟`
  if (safeDays < 1) return `${Math.round(safeDays * 24)} 小时`
  const rounded = Math.round(safeDays * 10) / 10
  return `${rounded} 天`
}

export function getReviewDefinition(word: Word): string {
  return word.meanings[0]?.definition.trim() || word.text
}

function normalizeOptionText(value: string): string {
  return value.trim().replace(/\s+/g, ' ').toLowerCase()
}

function shuffle<T>(items: T[], random: () => number): T[] {
  const result = [...items]
  for (let index = result.length - 1; index > 0; index -= 1) {
    const target = Math.floor(random() * (index + 1))
    const current = result[index]
    result[index] = result[target] as T
    result[target] = current as T
  }
  return result
}

/** 根据真实单词数据生成一道“看英文选中文释义”的复习题（纯函数，可注入随机源） */
export function buildReviewQuestion(
  word: Word,
  pool: readonly Word[],
  random: () => number = Math.random,
): ReviewQuestion {
  const correctAnswer = getReviewDefinition(word)
  const seen = new Set([normalizeOptionText(correctAnswer)])
  const distractors: string[] = []

  const candidates = shuffle(
    pool.filter((item) => item.id !== word.id),
    random,
  )
  for (const candidate of candidates) {
    const definition = getReviewDefinition(candidate)
    const key = normalizeOptionText(definition)
    if (!key || seen.has(key)) continue
    seen.add(key)
    distractors.push(definition)
    if (distractors.length === 3) break
  }

  const options = shuffle([correctAnswer, ...distractors], random)
  const correctIndex = options.findIndex(
    (option) => normalizeOptionText(option) === normalizeOptionText(correctAnswer),
  )

  return {
    word,
    options,
    correctIndex: correctIndex >= 0 ? correctIndex : 0,
    correctAnswer,
  }
}

/** 组装一次复习会话的题目队列（纯函数） */
export function buildReviewSession(
  seeds: readonly ReviewQueueSeed[],
  pool: readonly Word[],
  random: () => number = Math.random,
): ReviewQueueItem[] {
  return seeds.map((seed) => ({
    ...seed,
    question: buildReviewQuestion(seed.word, pool, random),
  }))
}

export async function createReviewSession(
  seeds: readonly ReviewQueueSeed[],
  random: () => number = Math.random,
): Promise<ReviewQueueItem[]> {
  const words = await getDataAccess().content.words.list()
  return buildReviewSession(seeds, words, random)
}

function getTime(value: string): number {
  const time = new Date(value).getTime()
  return Number.isNaN(time) ? 0 : time
}

/** 读取待复习队列与概览数据 */
export async function loadReviewOverview(now: Date = new Date()): Promise<ReviewOverview> {
  const { content, user } = getDataAccess()
  const progressList = await user.userWords.list()
  const words = await content.words.getByIds(progressList.map((progress) => progress.wordId))
  const wordById = new Map(words.map((word) => [word.id, word]))
  const learned: ReviewQueueSeed[] = []
  for (const progress of progressList) {
    const word = wordById.get(progress.wordId)
    if (word) learned.push({ word, progress })
  }

  const dueItems = learned
    .filter((item) => isWordDue(item.progress, now))
    .sort(
      (a, b) =>
        getTime(a.progress.nextReviewAt) - getTime(b.progress.nextReviewAt) ||
        a.word.id.localeCompare(b.word.id),
    )

  let nextReviewAt: string | null = null
  let nextReviewTime = Number.POSITIVE_INFINITY
  for (const item of learned) {
    if (isWordDue(item.progress, now)) continue
    const time = new Date(item.progress.nextReviewAt).getTime()
    if (Number.isNaN(time) || time <= now.getTime()) continue
    if (time < nextReviewTime) {
      nextReviewTime = time
      nextReviewAt = item.progress.nextReviewAt
    }
  }

  return { dueItems, totalLearned: learned.length, nextReviewAt }
}

/** 提交一次复习作答：判分 → 调度下次复习 → 写入进度、历史日志和每日统计 */
export async function submitReviewAnswer(
  wordId: string,
  selectedAnswer: string,
  now: Date = new Date(),
): Promise<ReviewSubmissionResult> {
  const { content, user } = getDataAccess()
  const word = await content.words.getById(wordId)
  if (!word) throw new Error('单词不存在')
  const previous = await user.userWords.getById(wordId)
  if (!previous) throw new Error('这个单词还没有学习记录')
  if (!isWordDue(previous, now)) throw new Error('这个单词还没到复习时间')

  const correctAnswer = getReviewDefinition(word)
  const isCorrect = normalizeOptionText(selectedAnswer) === normalizeOptionText(correctAnswer)
  const next = scheduleReview(previous, isCorrect ? 'correct' : 'wrong', now)
  const log = createReviewLog(previous, next, isCorrect, now)
  await user.reviewLogs.saveResult(next, log, toLocalDateKey(now))

  return {
    isCorrect,
    selectedAnswer,
    correctAnswer,
    previousProgress: previous,
    progress: next,
    log,
  }
}
