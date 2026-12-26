import type { WordbookStats } from './progress'

/** 首页“今日学习”汇总 */
export interface HomeToday {
  /** 本地日期 YYYY-MM-DD */
  date: string
  wordsLearned: number
  wordsReviewed: number
  effectiveSeconds: number
  /** 每日新词目标完成百分比（0–100） */
  newWordsPercent: number
  /** 每日学习时长目标完成百分比（0–100） */
  minutesPercent: number
}

/** 首页展示的当前词书 */
export interface HomeWordbook extends WordbookStats {
  id: string
  name: string
  description: string
}

/** 首页推荐场景卡片数据 */
export interface HomeScene {
  id: string
  name: string
  nameZh: string
  description: string
  coverImage?: string
  themeColor?: string
  categoryName: string
}

/** 首页全部展示数据（由 loadHomeSummary 从数据层组装） */
export interface HomeSummary {
  onboardingCompleted: boolean
  hasLearningRecords: boolean
  learningGoalLabel: string | null
  englishLevelLabel: string | null
  dailyNewWordGoal: number
  dailyMinutesGoal: number
  today: HomeToday
  dueWordCount: number
  activeWordbook: HomeWordbook | null
  recommendedScenes: HomeScene[]
}
