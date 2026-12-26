import type { SaveWordProgressOptions } from '@/data/contracts/user-data-repository'
import { db } from '@/data/db/database'
import type { DailyStats, UserWordProgress, WordPhase } from '@/types/progress'

export type { SaveWordProgressOptions }

const DEFAULT_EASE_FACTOR = 2.5

function getBaseConsecutiveCorrect(phase: WordPhase): number {
  if (phase === 'mastered') return 4
  if (phase === 'familiar') return 2
  return 0
}

/** 兼容旧版本缺少连续答对次数或仍使用 repetitions 的单词进度记录 */
export function normalizeWordProgress(
  record: UserWordProgress & { repetitions?: number },
): UserWordProgress {
  const phase: WordPhase =
    record.phase === 'familiar' || record.phase === 'mastered' ? record.phase : 'learning'
  const legacyRepetitions = typeof record.repetitions === 'number' ? record.repetitions : undefined
  const consecutiveCorrect =
    typeof record.consecutiveCorrect === 'number'
      ? record.consecutiveCorrect
      : (legacyRepetitions ?? getBaseConsecutiveCorrect(phase))

  const normalized: UserWordProgress = {
    ...record,
    phase,
    intervalDays:
      typeof record.intervalDays === 'number' && record.intervalDays > 0 ? record.intervalDays : 1,
    easeFactor:
      typeof record.easeFactor === 'number' && record.easeFactor > 0
        ? record.easeFactor
        : DEFAULT_EASE_FACTOR,
    consecutiveCorrect,
    lapses: typeof record.lapses === 'number' ? record.lapses : 0,
    correctCount: typeof record.correctCount === 'number' ? record.correctCount : 0,
    wrongCount: typeof record.wrongCount === 'number' ? record.wrongCount : 0,
  }
  delete (normalized as UserWordProgress & { repetitions?: number }).repetitions
  return normalized
}

export async function getWordProgress(wordId: string): Promise<UserWordProgress | undefined> {
  const record = await db.wordProgress.get(wordId)
  return record ? normalizeWordProgress(record) : undefined
}

export async function getAllWordProgress(): Promise<UserWordProgress[]> {
  const records = await db.wordProgress.toArray()
  return records.map(normalizeWordProgress)
}

export async function getFavoriteWordProgress(): Promise<UserWordProgress[]> {
  const records = await db.wordProgress.filter((progress) => progress.isFavorite).toArray()
  return records.map(normalizeWordProgress)
}

/**
 * 保存单条单词学习记录（收藏、掌握状态、复习共用同一条记录）。
 * 单词进度与每日新词计数在同一事务内写入，避免只更新一半。
 */
export async function saveWordProgress(
  record: UserWordProgress,
  options: SaveWordProgressOptions = {},
): Promise<void> {
  await db.transaction('rw', db.wordProgress, db.dailyStats, async () => {
    const next = normalizeWordProgress(record)
    await db.wordProgress.put(next)

    if (options.countNewWordDateKey) {
      const dateKey = options.countNewWordDateKey
      const existing = await db.dailyStats.get(dateKey)
      const base: DailyStats = existing ?? {
        date: dateKey,
        effectiveSeconds: 0,
        wordsLearned: 0,
        wordsReviewed: 0,
        unitsCompleted: 0,
        scenesCompleted: 0,
        simulationCorrect: 0,
        simulationTotal: 0,
      }
      await db.dailyStats.put({ ...base, wordsLearned: base.wordsLearned + 1 })
    }
  })
}

/** 删除单词学习记录；历史每日统计不回滚，避免已发生的学习痕迹凭空消失 */
export async function deleteWordProgress(wordId: string): Promise<void> {
  await db.wordProgress.delete(wordId)
}
