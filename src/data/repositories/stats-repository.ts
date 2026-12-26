import { db } from '@/data/db/database'
import { isWordDue } from '@/services/review'
import type { DailyStats, UserWordProgress } from '@/types/progress'

export async function getDailyStats(dateKey: string): Promise<DailyStats | undefined> {
  return db.dailyStats.get(dateKey)
}

/** 全部每日汇总，按日期升序 */
export async function getAllDailyStats(): Promise<DailyStats[]> {
  return db.dailyStats.orderBy('date').toArray()
}

/** 指定日期闭区间 [fromDateKey, toDateKey] 内的每日汇总，按日期升序 */
export async function getDailyStatsByRange(
  fromDateKey: string,
  toDateKey: string,
): Promise<DailyStats[]> {
  if (fromDateKey > toDateKey) return []
  return db.dailyStats.where('date').between(fromDateKey, toDateKey, true, true).toArray()
}

export async function getWordProgressByIds(
  wordIds: readonly string[],
): Promise<UserWordProgress[]> {
  if (wordIds.length === 0) return []
  const records = await db.wordProgress.bulkGet([...wordIds])
  return records.filter((record): record is UserWordProgress => record !== undefined)
}

export async function getDueWordCount(now: Date = new Date()): Promise<number> {
  return db.wordProgress.filter((progress) => isWordDue(progress, now)).count()
}

/** 是否已有任意学习痕迹（单词进度、单元进度、学习会话、模拟或每日统计） */
export async function hasLearningRecords(): Promise<boolean> {
  const counts = await Promise.all([
    db.wordProgress.count(),
    db.unitProgress.count(),
    db.studySessions.count(),
    db.dailyStats.count(),
    db.simulationAttempts.count(),
  ])
  return counts.some((count) => count > 0)
}
