import type { SaveUnitProgressOptions } from '@/data/contracts/user-data-repository'
import { db } from '@/data/db/database'
import type { DailyStats, UnitProgress } from '@/types/progress'

export type { SaveUnitProgressOptions }

/** 兼容旧版本缺少 completedSteps / simulationAnswers 的单元进度记录 */
export function normalizeUnitProgress(record: UnitProgress): UnitProgress {
  const completedSteps = Array.isArray(record.completedSteps)
    ? [...new Set(record.completedSteps)]
        .filter((step) => Number.isInteger(step) && step >= 1 && step <= 6)
        .sort((a, b) => a - b)
    : []
  return {
    ...record,
    completedSteps,
    simulationAnswers: Array.isArray(record.simulationAnswers) ? record.simulationAnswers : [],
  }
}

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

export async function getAllUnitProgress(): Promise<UnitProgress[]> {
  const records = await db.unitProgress.toArray()
  return records.map(normalizeUnitProgress)
}

export async function getUnitProgress(id: string): Promise<UnitProgress | undefined> {
  const record = await db.unitProgress.get(id)
  return record ? normalizeUnitProgress(record) : undefined
}

export async function getUnitProgressBySceneId(sceneId: string): Promise<UnitProgress[]> {
  const records = await db.unitProgress.where('sceneId').equals(sceneId).toArray()
  return records.map(normalizeUnitProgress)
}

/** 幂等创建单元学习记录：已存在时原样返回，不覆盖学习进度 */
export async function ensureUnitProgress(record: UnitProgress): Promise<UnitProgress> {
  return db.transaction('rw', db.unitProgress, async () => {
    const existing = await db.unitProgress.get(record.id)
    if (existing) return normalizeUnitProgress(existing)
    const next = normalizeUnitProgress(record)
    await db.unitProgress.put(next)
    return next
  })
}

/**
 * 保存单元进度。模拟统计与完成计数都在同一事务内更新，
 * 并且只有“首次完成”才会把 unitsCompleted / scenesCompleted 各加一次。
 */
export async function saveUnitProgress(
  record: UnitProgress,
  options: SaveUnitProgressOptions = {},
): Promise<void> {
  await db.transaction('rw', db.unitProgress, db.dailyStats, async () => {
    const next = normalizeUnitProgress(record)
    const previous = await db.unitProgress.get(next.id)
    await db.unitProgress.put(next)

    const isFirstCompletion = Boolean(
      options.unitCompletion && next.status === 'completed' && previous?.status !== 'completed',
    )
    if (!options.simulationSummary && !isFirstCompletion) return

    const dateKey = options.simulationSummary?.dateKey ?? options.unitCompletion?.dateKey
    if (!dateKey) return

    const existing = await db.dailyStats.get(dateKey)
    const stats: DailyStats = existing ? { ...existing } : createEmptyDailyStats(dateKey)

    if (options.simulationSummary) {
      stats.simulationCorrect += options.simulationSummary.correct
      stats.simulationTotal += options.simulationSummary.total
    }

    if (isFirstCompletion && options.unitCompletion) {
      stats.unitsCompleted += 1
      const sceneProgress = await db.unitProgress.where('sceneId').equals(next.sceneId).toArray()
      const statusByUnitId = new Map(sceneProgress.map((item) => [item.unitId, item.status]))
      const allSceneUnitsCompleted =
        options.unitCompletion.sceneUnitIds.length > 0 &&
        options.unitCompletion.sceneUnitIds.every(
          (unitId) => statusByUnitId.get(unitId) === 'completed',
        )
      if (allSceneUnitsCompleted) stats.scenesCompleted += 1
    }

    await db.dailyStats.put(stats)
  })
}

/** 删除单元学习记录；历史每日统计不回滚，避免已发生的学习痕迹凭空消失 */
export async function deleteUnitProgress(id: string): Promise<void> {
  await db.unitProgress.delete(id)
}
