import type { Word } from './content'
import type { ReviewLog, UserWordProgress } from './progress'

/** 第一版复习页只区分答对 / 答错 */
export type ReviewOutcome = 'correct' | 'wrong'

export interface ReviewQueueSeed {
  word: Word
  progress: UserWordProgress
}

export interface ReviewOverview {
  dueItems: ReviewQueueSeed[]
  /** 已有学习记录的单词总数 */
  totalLearned: number
  /** 未到期单词中最近的一次复习时间；没有则为 null */
  nextReviewAt: string | null
}

export interface ReviewQuestion {
  word: Word
  /** 中文释义选项（4 项，包含正确答案） */
  options: string[]
  correctIndex: number
  correctAnswer: string
}

export interface ReviewQueueItem extends ReviewQueueSeed {
  question: ReviewQuestion
}

export interface ReviewSubmissionResult {
  isCorrect: boolean
  selectedAnswer: string
  correctAnswer: string
  previousProgress: UserWordProgress
  progress: UserWordProgress
  log: ReviewLog
}

export interface ReviewSessionAnswer {
  item: ReviewQueueItem
  selectedAnswer: string
  result: ReviewSubmissionResult
}
