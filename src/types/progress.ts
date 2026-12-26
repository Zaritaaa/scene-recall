/**
 * 用户学习数据类型：档案、单词进度、复习记录、单元进度、学习会话、每日汇总。
 * 与静态内容数据分开保存：第一版写入浏览器 IndexedDB；未来接入云端时按用户 id 隔离。
 * 实体对应：UserWords = UserWordProgress（wordId 为主键，全局仅一条）；
 * UserScenarios = UnitProgress（以 sceneId + unitId 为单位，场景总进度由单元记录派生）；
 * StudySessions = StudySession。
 */

import type { SceneId, UnitId, WordId } from './content'

/** 学习方向（PRD 5.1） */
export const LEARNING_GOALS = ['cet4', 'cet6', 'ielts', 'daily', 'business', 'other'] as const
export type LearningGoal = (typeof LEARNING_GOALS)[number]

export const LEARNING_GOAL_LABELS: Record<LearningGoal, string> = {
  cet4: 'CET-4',
  cet6: 'CET-6',
  ielts: 'IELTS',
  daily: '日常英语',
  business: '职场英语',
  other: '其他生活应用',
}

/** 英语水平（D4：6 档，MVP 仅记录并用于推荐） */
export const ENGLISH_LEVELS = [
  'beginner',
  'junior',
  'senior',
  'cet4',
  'cet6',
  'ielts-plus',
] as const
export type EnglishLevel = (typeof ENGLISH_LEVELS)[number]

export const ENGLISH_LEVEL_LABELS: Record<EnglishLevel, string> = {
  beginner: '零基础',
  junior: '初中水平',
  senior: '高中水平',
  cet4: 'CET-4',
  cet6: 'CET-6',
  'ielts-plus': '雅思及以上',
}

export const DEFAULT_DAILY_NEW_WORD_GOAL = 20
export const DEFAULT_DAILY_MINUTES_GOAL = 15

export interface UserProfile {
  /** 游客模式固定为 'local'；接入云端后对应账号 id */
  id: string
  /** 学习方向可多选，按固定顺序保存；空数组表示尚未设置 */
  learningGoals: LearningGoal[]
  englishLevel: EnglishLevel | null
  /** 当前绑定/学习的词书 */
  activeWordbookId: string | null
  dailyNewWordGoal: number
  dailyMinutesGoal: number
  onboardingCompleted: boolean
  contentVersion: string
  createdAt: string
  updatedAt: string
}

/** 存储态：学习中 / 基本掌握 / 已掌握（未学习 = 无记录；待复习 = 到期后推导） */
export type WordPhase = 'learning' | 'familiar' | 'mastered'

/** 展示态（PRD 6.2.4 五状态） */
export type WordDisplayStatus = 'new' | 'learning' | 'due' | 'familiar' | 'mastered'

export const WORD_DISPLAY_STATUS_LABELS: Record<WordDisplayStatus, string> = {
  new: '未学习',
  learning: '学习中',
  due: '待复习',
  familiar: '基本掌握',
  mastered: '已掌握',
}

export type StudySource = 'wordbook' | 'scene' | 'review' | 'simulation'

export interface UserWordProgress {
  /** 主键：一个单词全局只有一条进度，跨词书/场景不重复计数 */
  wordId: WordId
  phase: WordPhase
  isFavorite: boolean
  favoritedAt?: string
  firstLearnedAt: string
  lastStudiedAt: string
  /** 最近一次完成复习的时间；手动标记与首次学习不会更新 */
  lastReviewedAt?: string
  nextReviewAt: string
  /** 当前复习间隔（天，支持小于 1 天的短间隔） */
  intervalDays: number
  easeFactor: number
  /** 连续答对次数；任何一次答错立即清零 */
  consecutiveCorrect: number
  lapses: number
  correctCount: number
  wrongCount: number
  lastSource?: StudySource
}

export type ReviewResult = 'forgot' | 'hard' | 'good' | 'easy'

export interface ReviewLog {
  id?: number
  wordId: WordId
  reviewedAt: string
  result: ReviewResult
  source: StudySource
  previousIntervalDays: number
  nextIntervalDays: number
  previousPhase?: WordPhase
  nextPhase?: WordPhase
  consecutiveCorrectBefore?: number
  consecutiveCorrectAfter?: number
  nextReviewAt?: string
}

export type UnitLearningStatus = 'in_progress' | 'completed'

export const UNIT_STEP_COUNT = 6

/** 情景模拟单轮作答记录（按提交顺序保存，用于刷新后恢复） */
export interface SimulationAnswerRecord {
  roundId: string
  answer: string
  isCorrect: boolean
}

export interface UnitProgress {
  /** `${sceneId}:${unitId}` */
  id: string
  sceneId: SceneId
  unitId: UnitId
  status: UnitLearningStatus
  /** 当前进行到第几步（1–6），完成后为 6 */
  currentStep: number
  /** 已完成的步骤编号（1–6），完成后包含全部步骤 */
  completedSteps: number[]
  bestSimulationScore: number | null
  lastSimulationScore: number | null
  attempts: number
  /** 当前轮模拟作答；重新练习时清空，完成后保留用于展示 */
  simulationAnswers?: SimulationAnswerRecord[]
  startedAt: string
  completedAt?: string
  updatedAt: string
}

export type SimulationAttemptStatus = 'in_progress' | 'completed'

/** 独立情景模拟的一次练习记录（含进行中的草稿与已完成成绩） */
export interface SimulationAttempt {
  id?: number
  sceneId: SceneId
  unitId: UnitId
  status: SimulationAttemptStatus
  answers: SimulationAnswerRecord[]
  totalQuestions: number
  correctCount: number
  wrongCount: number
  /** 0–100 的整数正确率 */
  accuracy: number
  /** 本次模拟涉及的学习单词（去重） */
  involvedWordIds: WordId[]
  startedAt: string
  updatedAt: string
  completedAt?: string
  /** 模拟页可见期间累计的实际用时（秒） */
  durationSeconds: number
}

export type StudySessionType = 'vocabulary' | 'review' | 'scene_unit' | 'simulation'

export const STUDY_SESSION_TYPES: readonly StudySessionType[] = [
  'vocabulary',
  'review',
  'scene_unit',
  'simulation',
]

/** 学习会话记录（StudySessions）：每次学习页面的有效学习时段汇总 */
export interface StudySession {
  id?: number
  type: StudySessionType
  startedAt: string
  endedAt: string
  /** 有效学习秒数（仅统计实际学习操作时间） */
  effectiveSeconds: number
  sceneId?: SceneId
  unitId?: UnitId
  wordsLearned: number
  wordsReviewed: number
  simulationCorrect: number
  simulationTotal: number
}

/** 新增学习会话时的输入（id 由存储层生成） */
export type StudySessionInput = Omit<StudySession, 'id'>

/** 修改学习会话时允许更新的字段 */
export type StudySessionPatch = Partial<StudySessionInput>

export interface DailyStats {
  /** 本地日期 YYYY-MM-DD */
  date: string
  effectiveSeconds: number
  wordsLearned: number
  wordsReviewed: number
  unitsCompleted: number
  scenesCompleted: number
  simulationCorrect: number
  simulationTotal: number
}

/** 词书完成度汇总（D6：完成率与掌握率分开统计） */
export interface WordbookStats {
  totalWords: number
  learnedWords: number
  masteredWords: number
  /** 已学习 ÷ 总词数 × 100（0–100） */
  completionRate: number
  /** 已掌握（基本掌握 + 已掌握）÷ 总词数 × 100（0–100） */
  masteryRate: number
}
