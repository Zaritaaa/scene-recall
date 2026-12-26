import type { WordbookOverview } from './vocabulary'

/** My Learning 今日学习汇总 */
export interface MyLearningToday {
  date: string
  effectiveSeconds: number
  effectiveMinutes: number
  dailyMinutesGoal: number
  minutesPercent: number
  wordsLearned: number
  wordsReviewed: number
  dailyNewWordGoal: number
  newWordsPercent: number
}

/** 连续学习天数：今天尚无活动时延续到昨天的连续记录，当天未结束不打断 */
export interface MyLearningStreak {
  currentDays: number
  totalActiveDays: number
  todayActive: boolean
}

/** 最近 7 天中的一天（用于展示每日有效学习时长趋势） */
export interface MyLearningDay {
  date: string
  /** 星期简称，如“一”“日” */
  weekdayLabel: string
  effectiveSeconds: number
  active: boolean
  isToday: boolean
}

/** 累计掌握词汇：累计掌握 = 基本掌握 + 已掌握 */
export interface MyLearningMastery {
  totalMastered: number
  familiarWords: number
  masteredWords: number
  learningWords: number
  learnedTotal: number
  dueCount: number
}

/** 已完成场景：按已开放场景的全部单元是否完成派生，不单独保存场景主表 */
export interface MyLearningScenes {
  completedScenes: number
  inProgressScenes: number
  availableSceneCount: number
  completedSceneNames: string[]
}

export interface MyLearningData {
  generatedAt: string
  hasLearningRecords: boolean
  today: MyLearningToday
  recentDays: MyLearningDay[]
  streak: MyLearningStreak
  mastery: MyLearningMastery
  scenes: MyLearningScenes
  wordbooks: WordbookOverview[]
}
