import { db } from '@/data/db/database'
import type { DailyStats, ReviewLog, UserWordProgress } from '@/types/progress'

function createEmptyDailyStats(dateKey: string): DailyStats {
  return {
    date: dateKey,
    effectiveSeconds: 0,
    wordsLearned: 0,
    wordsReviewed: 0,
    unitsCompleted: 0,
    scenesCompleted: 0,
    simulationCorrect: 0,
    simulationTotal: 0,
  }
}

/**
 * 保存一次复习结果：单词进度、复习历史、每日复习数在同一事务内写入。
 * 失败时三者一起回滚，避免出现“进度变了但没有记录”的半完成状态。
 */
export async function saveReviewResult(
  progress: UserWordProgress,
  log: Omit<ReviewLog, 'id'>,
  dateKey: string,
): Promise<void> {
  await db.transaction('rw', db.wordProgress, db.reviewLogs, db.dailyStats, async () => {
    await db.wordProgress.put(progress)
    await db.reviewLogs.add(log)
    const existing = await db.dailyStats.get(dateKey)
    const base: DailyStats = existing ?? createEmptyDailyStats(dateKey)
    await db.dailyStats.put({ ...base, wordsReviewed: base.wordsReviewed + 1 })
  })
}

export async function getReviewLogsByWordId(wordId: string): Promise<ReviewLog[]> {
  const logs = await db.reviewLogs.where('wordId').equals(wordId).toArray()
  return logs.sort((a, b) => {
    const timeDiff = new Date(a.reviewedAt).getTime() - new Date(b.reviewedAt).getTime()
    return timeDiff !== 0 ? timeDiff : (a.id ?? 0) - (b.id ?? 0)
  })
}

export async function getReviewLogsCount(): Promise<number> {
  return db.reviewLogs.count()
}
