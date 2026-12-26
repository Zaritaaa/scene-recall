import type { UserDataRepository } from '@/data/contracts'
import { getUnitProgressId } from '@/data/contracts'
import { db } from '@/data/db/database'
import {
  completeOnboarding,
  getProfile,
  saveProfilePatch,
} from '@/data/repositories/profile-repository'
import {
  getReviewLogsByWordId,
  getReviewLogsCount,
  saveReviewResult,
} from '@/data/repositories/review-repository'
import {
  deleteUnitProgress,
  ensureUnitProgress,
  getAllUnitProgress,
  getUnitProgress,
  getUnitProgressBySceneId,
  saveUnitProgress,
} from '@/data/repositories/scenario-repository'
import {
  deleteSimulationAttempt,
  getActiveSimulationAttempt,
  getLatestCompletedSimulationAttempt,
  getSimulationAttempt,
  getSimulationAttemptsByUnit,
  saveSimulationAttempt,
  startSimulationDraft,
  updateActiveSimulationAttemptDuration,
} from '@/data/repositories/simulation-repository'
import {
  getAllDailyStats,
  getDailyStats,
  getDailyStatsByRange,
  getDueWordCount,
  getWordProgressByIds,
  hasLearningRecords,
} from '@/data/repositories/stats-repository'
import {
  addEffectiveStudyTime,
  createStudySession,
  deleteStudySession,
  getAllStudySessions,
  getStudySession,
  getStudySessionsByRange,
  updateStudySession,
} from '@/data/repositories/study-session-repository'
import {
  deleteWordProgress,
  getAllWordProgress,
  getFavoriteWordProgress,
  getWordProgress,
  saveWordProgress,
} from '@/data/repositories/vocabulary-repository'

const REOPENABLE_ERROR_NAMES = new Set([
  'DatabaseClosedError',
  'OpenFailedError',
  'MissingAPIError',
])

function isReopenableError(error: unknown): boolean {
  if (typeof error !== 'object' || error === null || !('name' in error)) return false
  return REOPENABLE_ERROR_NAMES.has(String(error.name))
}

/**
 * Dexie 在打开失败或连接被关闭后，会在当前页面会话内持续拒绝查询。
 * 统一捕获这类错误并在重试前重新打开数据库，让页面的「重新加载」可以恢复。
 */
function reopenOnClosed<T extends object>(namespace: T): T {
  const wrapped: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(namespace)) {
    if (typeof value === 'function') {
      const operation = value as (...args: unknown[]) => Promise<unknown>
      wrapped[key] = async (...args: unknown[]) => {
        try {
          return await operation(...args)
        } catch (error) {
          if (!isReopenableError(error)) throw error
          await db.open()
          return operation(...args)
        }
      }
    } else if (value && typeof value === 'object') {
      wrapped[key] = reopenOnClosed(value)
    } else {
      wrapped[key] = value
    }
  }
  return wrapped as T
}

/**
 * 本地游客用户数据适配器：把 IndexedDB 仓储包装为统一的 UserDataRepository。
 * 未来接入 Supabase 时，新增云端适配器实现同一接口即可，页面与服务层无需改动。
 */
export const localUserProvider: UserDataRepository = reopenOnClosed({
  profile: {
    get: getProfile,
    savePatch: saveProfilePatch,
    completeOnboarding,
  },
  userWords: {
    list: getAllWordProgress,
    listFavorites: getFavoriteWordProgress,
    getById: getWordProgress,
    listByIds: getWordProgressByIds,
    countDue: getDueWordCount,
    save: saveWordProgress,
    delete: deleteWordProgress,
  },
  userScenarios: {
    list: getAllUnitProgress,
    listByScene: getUnitProgressBySceneId,
    getByUnit: (sceneId, unitId) => getUnitProgress(getUnitProgressId(sceneId, unitId)),
    ensure: ensureUnitProgress,
    save: saveUnitProgress,
    deleteById: deleteUnitProgress,
  },
  studySessions: {
    list: getAllStudySessions,
    getById: getStudySession,
    listByRange: getStudySessionsByRange,
    create: createStudySession,
    update: updateStudySession,
    delete: deleteStudySession,
    addEffectiveTime: addEffectiveStudyTime,
  },
  dailyStats: {
    get: getDailyStats,
    list: getAllDailyStats,
    listByRange: getDailyStatsByRange,
  },
  reviewLogs: {
    saveResult: saveReviewResult,
    listByWordId: getReviewLogsByWordId,
    count: getReviewLogsCount,
  },
  simulationAttempts: {
    listByUnit: getSimulationAttemptsByUnit,
    getById: getSimulationAttempt,
    getActive: getActiveSimulationAttempt,
    getLatestCompleted: getLatestCompletedSimulationAttempt,
    startDraft: startSimulationDraft,
    save: saveSimulationAttempt,
    updateActiveDuration: updateActiveSimulationAttemptDuration,
    deleteById: deleteSimulationAttempt,
  },
  hasLearningRecords,
})
