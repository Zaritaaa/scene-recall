import type { SaveSimulationAttemptOptions } from '@/data/contracts/user-data-repository'
import { db } from '@/data/db/database'
import type { DailyStats, SimulationAttempt } from '@/types/progress'

export type { SaveSimulationAttemptOptions }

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

export async function getSimulationAttemptsByUnit(
  sceneId: string,
  unitId: string,
): Promise<SimulationAttempt[]> {
  return db.simulationAttempts.where('[sceneId+unitId]').equals([sceneId, unitId]).toArray()
}

export async function getSimulationAttempt(id: number): Promise<SimulationAttempt | undefined> {
  return db.simulationAttempts.get(id)
}

export async function getActiveSimulationAttempt(
  sceneId: string,
  unitId: string,
): Promise<SimulationAttempt | undefined> {
  const attempts = await getSimulationAttemptsByUnit(sceneId, unitId)
  return attempts
    .filter((attempt) => attempt.status === 'in_progress')
    .sort((a, b) => {
      const timeDiff = new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      return timeDiff !== 0 ? timeDiff : (b.id ?? 0) - (a.id ?? 0)
    })[0]
}

export async function getLatestCompletedSimulationAttempt(
  sceneId: string,
  unitId: string,
): Promise<SimulationAttempt | undefined> {
  const attempts = await getSimulationAttemptsByUnit(sceneId, unitId)
  return attempts
    .filter((attempt) => attempt.status === 'completed')
    .sort((a, b) => {
      const timeDiff =
        new Date(b.completedAt ?? b.updatedAt).getTime() -
        new Date(a.completedAt ?? a.updatedAt).getTime()
      return timeDiff !== 0 ? timeDiff : (b.id ?? 0) - (a.id ?? 0)
    })[0]
}

/**
 * 开始新一轮独立模拟：清除该单元未完成的草稿（已完成成绩保留），再写入新草稿。
 * 返回带自增 id 的完整记录。
 */
export async function startSimulationDraft(
  attempt: Omit<SimulationAttempt, 'id'>,
): Promise<SimulationAttempt> {
  return db.transaction('rw', db.simulationAttempts, async () => {
    const existing = await db.simulationAttempts
      .where('[sceneId+unitId]')
      .equals([attempt.sceneId, attempt.unitId])
      .toArray()
    const activeIds = existing
      .filter((item) => item.status === 'in_progress')
      .map((item) => item.id)
      .filter((id): id is number => typeof id === 'number')
    if (activeIds.length > 0) {
      await db.simulationAttempts.bulkDelete(activeIds)
    }
    const id = await db.simulationAttempts.add(attempt)
    return { ...attempt, id }
  })
}

export async function saveSimulationAttempt(
  attempt: SimulationAttempt,
  options: SaveSimulationAttemptOptions = {},
): Promise<void> {
  await db.transaction('rw', db.simulationAttempts, db.dailyStats, async () => {
    if (typeof attempt.id !== 'number') throw new Error('模拟记录缺少 id')
    const previous = await db.simulationAttempts.get(attempt.id)
    await db.simulationAttempts.put(attempt)

    const summary = options.simulationSummary
    if (!summary) return
    if (attempt.status !== 'completed' || previous?.status === 'completed') return

    const existingStats = await db.dailyStats.get(summary.dateKey)
    const stats: DailyStats = existingStats
      ? { ...existingStats }
      : createEmptyDailyStats(summary.dateKey)
    stats.simulationCorrect += summary.correct
    stats.simulationTotal += summary.total
    await db.dailyStats.put(stats)
  })
}

/** 仅更新进行中草稿的累计用时，不覆盖同时写入的作答内容 */
export async function updateActiveSimulationAttemptDuration(
  attemptId: number,
  durationSeconds: number,
  now: Date = new Date(),
): Promise<SimulationAttempt | undefined> {
  return db.transaction('rw', db.simulationAttempts, async () => {
    const attempt = await db.simulationAttempts.get(attemptId)
    if (!attempt || attempt.status !== 'in_progress') return attempt
    const safeSeconds =
      Number.isFinite(durationSeconds) && durationSeconds > 0 ? Math.floor(durationSeconds) : 0
    const next: SimulationAttempt = {
      ...attempt,
      durationSeconds: Math.max(attempt.durationSeconds, safeSeconds),
      updatedAt: now.toISOString(),
    }
    await db.simulationAttempts.put(next)
    return next
  })
}

/** 删除一条模拟记录（用于用户数据维护） */
export async function deleteSimulationAttempt(id: number): Promise<void> {
  await db.simulationAttempts.delete(id)
}
