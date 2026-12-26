import { getDataAccess } from '@/data'
import { createDefaultProfile } from '@/data/contracts'
import { calculateDailyGoalProgress, secondsToWholeMinutes, toLocalDateKey } from '@/services/stats'
import { buildWordbookOverviews } from '@/services/vocabulary'
import type { Scene } from '@/types/content'
import type {
  MyLearningData,
  MyLearningDay,
  MyLearningScenes,
  MyLearningStreak,
} from '@/types/learning'
import type { DailyStats, UnitProgress } from '@/types/progress'

const WEEKDAY_LABELS = ['日', '一', '二', '三', '四', '五', '六'] as const
const DATE_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/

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

/** 某一天是否留下过任意真实学习活动（用于连续学习天数与活跃日判断） */
export function hasLearningActivity(stats: DailyStats | undefined): boolean {
  if (!stats) return false
  return (
    stats.effectiveSeconds > 0 ||
    stats.wordsLearned > 0 ||
    stats.wordsReviewed > 0 ||
    stats.unitsCompleted > 0 ||
    stats.scenesCompleted > 0 ||
    stats.simulationTotal > 0 ||
    stats.simulationCorrect > 0
  )
}

/** 以本地中午为基准计算前 offsetDays 天的日期，避开夏令时/午夜边界问题 */
function localDayAtOffset(today: Date, offsetDays: number): Date {
  return new Date(today.getFullYear(), today.getMonth(), today.getDate() - offsetDays, 12)
}

/**
 * 计算连续学习天数：
 * - 今天已有学习活动：从今天向前连续计数；
 * - 今天还没有活动：从昨天向前连续计数（当天尚未结束，不打断已有连续记录）；
 * - 今天与昨天都没有活动：连续天数为 0。
 */
export function calculateLearningStreak(
  dailyStatsList: readonly DailyStats[],
  today: Date = new Date(),
): MyLearningStreak {
  const todayKey = toLocalDateKey(today)
  const activeDates = new Set(
    dailyStatsList
      .filter((stats) => DATE_KEY_PATTERN.test(stats.date) && hasLearningActivity(stats))
      .map((stats) => stats.date),
  )
  const totalActiveDays = [...activeDates].filter((dateKey) => dateKey <= todayKey).length
  const todayActive = activeDates.has(todayKey)

  let currentDays = 0
  let offset = todayActive ? 0 : 1
  while (activeDates.has(toLocalDateKey(localDayAtOffset(today, offset)))) {
    currentDays += 1
    offset += 1
  }
  return { currentDays, totalActiveDays, todayActive }
}

/** 最近 N 天（含今天）的每日有效学习时长，按日期从早到晚排列 */
export function buildRecentDays(
  dailyStatsList: readonly DailyStats[],
  today: Date = new Date(),
  dayCount = 7,
): MyLearningDay[] {
  const statsByDate = new Map(dailyStatsList.map((stats) => [stats.date, stats]))
  const days: MyLearningDay[] = []
  for (let offset = dayCount - 1; offset >= 0; offset -= 1) {
    const date = localDayAtOffset(today, offset)
    const dateKey = toLocalDateKey(date)
    const stats = statsByDate.get(dateKey)
    days.push({
      date: dateKey,
      weekdayLabel: WEEKDAY_LABELS[date.getDay()] ?? '',
      effectiveSeconds: stats?.effectiveSeconds ?? 0,
      active: hasLearningActivity(stats),
      isToday: offset === 0,
    })
  }
  return days
}

/** 把有效学习秒数格式化为可读时长，如“45 秒”“12 分钟”“1 小时 5 分钟” */
export function formatEffectiveDuration(totalSeconds: number): string {
  const seconds = Number.isFinite(totalSeconds) ? Math.max(0, Math.floor(totalSeconds)) : 0
  if (seconds === 0) return '0 分钟'
  if (seconds < 60) return `${seconds} 秒`
  const totalMinutes = Math.floor(seconds / 60)
  if (totalMinutes < 60) return `${totalMinutes} 分钟`
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  return minutes > 0 ? `${hours} 小时 ${minutes} 分钟` : `${hours} 小时`
}

/** 场景完成情况：仅统计已开放且已有单元的完整场景（单元级记录全部 completed） */
export function buildSceneCompletionSummary(
  scenes: readonly Scene[],
  progressList: readonly UnitProgress[],
): MyLearningScenes {
  const progressKeys = new Set(progressList.map((progress) => progress.id))
  const completedSceneNames: string[] = []
  let completedScenes = 0
  let inProgressScenes = 0

  for (const scene of scenes) {
    if (scene.status !== 'available' || scene.unitIds.length === 0) continue
    const completedUnits = scene.unitIds.filter((unitId) =>
      progressList.some(
        (progress) => progress.id === `${scene.id}:${unitId}` && progress.status === 'completed',
      ),
    ).length
    if (completedUnits === scene.unitIds.length) {
      completedScenes += 1
      completedSceneNames.push(scene.nameZh || scene.name)
    } else if (scene.unitIds.some((unitId) => progressKeys.has(`${scene.id}:${unitId}`))) {
      inProgressScenes += 1
    }
  }

  return {
    completedScenes,
    inProgressScenes,
    availableSceneCount: scenes.filter((scene) => scene.status === 'available').length,
    completedSceneNames,
  }
}

/** 组装 My Learning 五项核心数据：全部来自真实学习记录，不生成占位数据 */
export async function loadMyLearningData(now: Date = new Date()): Promise<MyLearningData> {
  const { content, user } = getDataAccess()
  const todayKey = toLocalDateKey(now)
  const [
    storedProfile,
    progressList,
    dueCount,
    dailyStatsList,
    unitProgressList,
    wordbooks,
    availableScenes,
    hasRecords,
  ] = await Promise.all([
    user.profile.get(),
    user.userWords.list(),
    user.userWords.countDue(now),
    user.dailyStats.list(),
    user.userScenarios.list(),
    content.wordbooks.list(),
    content.scenarios.listAvailable(),
    user.hasLearningRecords(),
  ])

  const profile = storedProfile ?? createDefaultProfile(now)
  const todayStats =
    dailyStatsList.find((stats) => stats.date === todayKey) ?? createEmptyDailyStats(todayKey)
  const dailyProgress = calculateDailyGoalProgress(todayStats, profile)

  let familiarWords = 0
  let masteredWords = 0
  let learningWords = 0
  for (const progress of progressList) {
    if (progress.phase === 'mastered') masteredWords += 1
    else if (progress.phase === 'familiar') familiarWords += 1
    else learningWords += 1
  }

  return {
    generatedAt: now.toISOString(),
    hasLearningRecords: hasRecords,
    today: {
      date: todayKey,
      effectiveSeconds: todayStats.effectiveSeconds,
      effectiveMinutes: secondsToWholeMinutes(todayStats.effectiveSeconds),
      dailyMinutesGoal: profile.dailyMinutesGoal,
      minutesPercent: dailyProgress.minutesPercent,
      wordsLearned: todayStats.wordsLearned,
      wordsReviewed: todayStats.wordsReviewed,
      dailyNewWordGoal: profile.dailyNewWordGoal,
      newWordsPercent: dailyProgress.newWordsPercent,
    },
    recentDays: buildRecentDays(dailyStatsList, now, 7),
    streak: calculateLearningStreak(dailyStatsList, now),
    mastery: {
      totalMastered: familiarWords + masteredWords,
      familiarWords,
      masteredWords,
      learningWords,
      learnedTotal: progressList.length,
      dueCount,
    },
    scenes: buildSceneCompletionSummary(availableScenes, unitProgressList),
    wordbooks: buildWordbookOverviews(wordbooks, profile.activeWordbookId, progressList),
  }
}
