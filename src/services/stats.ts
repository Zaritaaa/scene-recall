import type { Wordbook } from '@/types/content'
import type { DailyStats, UserProfile, UserWordProgress, WordbookStats } from '@/types/progress'

/** 生成按本地时区计算的日期键 YYYY-MM-DD */
export function toLocalDateKey(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function clampPercent(value: number): number {
  if (!Number.isFinite(value)) return 0
  return Math.min(100, Math.max(0, value))
}

/** 词书完成度（D6：已学习 ≠ 已掌握，完成率与掌握率分开计算） */
export function calculateWordbookProgress(
  wordbook: Wordbook,
  progressList: readonly UserWordProgress[],
): WordbookStats {
  const totalWords = wordbook.wordIds.length
  if (totalWords === 0) {
    return { totalWords: 0, learnedWords: 0, masteredWords: 0, completionRate: 0, masteryRate: 0 }
  }

  const progressByWordId = new Map(progressList.map((progress) => [progress.wordId, progress]))
  let learnedWords = 0
  let masteredWords = 0

  for (const wordId of wordbook.wordIds) {
    const progress = progressByWordId.get(wordId)
    if (!progress) continue
    learnedWords += 1
    if (progress.phase === 'familiar' || progress.phase === 'mastered') {
      masteredWords += 1
    }
  }

  return {
    totalWords,
    learnedWords,
    masteredWords,
    completionRate: (learnedWords / totalWords) * 100,
    masteryRate: (masteredWords / totalWords) * 100,
  }
}

export interface DailyGoalProgress {
  newWordsPercent: number
  minutesPercent: number
}

export function calculateDailyGoalProgress(
  stats: Pick<DailyStats, 'wordsLearned' | 'effectiveSeconds'>,
  goals: Pick<UserProfile, 'dailyNewWordGoal' | 'dailyMinutesGoal'>,
): DailyGoalProgress {
  const newWordsPercent =
    goals.dailyNewWordGoal > 0
      ? clampPercent((stats.wordsLearned / goals.dailyNewWordGoal) * 100)
      : 0
  const minutesPercent =
    goals.dailyMinutesGoal > 0
      ? clampPercent((stats.effectiveSeconds / 60 / goals.dailyMinutesGoal) * 100)
      : 0
  return { newWordsPercent, minutesPercent }
}

/** 将有效学习秒数换算为已完成的整分钟数（展示用） */
export function secondsToWholeMinutes(seconds: number): number {
  if (!Number.isFinite(seconds) || seconds <= 0) return 0
  return Math.floor(seconds / 60)
}
