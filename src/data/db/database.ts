import Dexie, { type Table } from 'dexie'
import type {
  DailyStats,
  ReviewLog,
  SimulationAttempt,
  StudySession,
  UnitProgress,
  UserProfile,
  UserWordProgress,
} from '@/types/progress'

export const DB_NAME = 'scene-recall'

/**
 * 本地数据库（IndexedDB / Dexie）。
 * 结构变更只能通过新增 version() 迁移，禁止直接改动已发布版本的表定义。
 */
export class SceneRecallDatabase extends Dexie {
  profile!: Table<UserProfile, string>
  wordProgress!: Table<UserWordProgress, string>
  reviewLogs!: Table<ReviewLog, number>
  unitProgress!: Table<UnitProgress, string>
  studySessions!: Table<StudySession, number>
  dailyStats!: Table<DailyStats, string>
  simulationAttempts!: Table<SimulationAttempt, number>

  constructor(name: string = DB_NAME) {
    super(name)
    this.version(1).stores({
      profile: 'id',
      wordProgress: 'wordId, phase, nextReviewAt, isFavorite',
      reviewLogs: '++id, wordId, reviewedAt',
      unitProgress: 'id, sceneId, status',
      studySessions: '++id, type, startedAt',
      dailyStats: 'date',
    })

    // 阶段四：学习方向由单个改为多选，旧档案自动迁移为数组
    this.version(2)
      .stores({
        profile: 'id',
        wordProgress: 'wordId, phase, nextReviewAt, isFavorite',
        reviewLogs: '++id, wordId, reviewedAt',
        unitProgress: 'id, sceneId, status',
        studySessions: '++id, type, startedAt',
        dailyStats: 'date',
      })
      .upgrade(async (tx) => {
        await tx
          .table('profile')
          .toCollection()
          .modify((profile: Record<string, unknown>) => {
            if (!Array.isArray(profile.learningGoals)) {
              const legacy = profile.learningGoal
              profile.learningGoals = typeof legacy === 'string' && legacy ? [legacy] : []
            }
            delete profile.learningGoal
          })
      })

    // 阶段六 / 七：新增独立情景模拟记录；单词进度补齐连续答对次数
    this.version(3)
      .stores({
        profile: 'id',
        wordProgress: 'wordId, phase, nextReviewAt, isFavorite',
        reviewLogs: '++id, wordId, reviewedAt',
        unitProgress: 'id, sceneId, status',
        studySessions: '++id, type, startedAt',
        dailyStats: 'date',
        simulationAttempts: '++id, sceneId, unitId, [sceneId+unitId], status, completedAt',
      })
      .upgrade(async (tx) => {
        await tx
          .table('wordProgress')
          .toCollection()
          .modify((record: Record<string, unknown>) => {
            const phase =
              record.phase === 'familiar' || record.phase === 'mastered' ? record.phase : 'learning'
            if (typeof record.consecutiveCorrect !== 'number') {
              record.consecutiveCorrect = phase === 'mastered' ? 4 : phase === 'familiar' ? 2 : 0
            }
            if (typeof record.easeFactor !== 'number') record.easeFactor = 2.5
            if (typeof record.intervalDays !== 'number') record.intervalDays = 1
            if (typeof record.correctCount !== 'number') record.correctCount = 0
            if (typeof record.wrongCount !== 'number') record.wrongCount = 0
            if (typeof record.lapses !== 'number') record.lapses = 0
            delete record.repetitions
          })
      })
  }
}

export const db = new SceneRecallDatabase()
