import { CONTENT_VERSION } from '@/data/content/manifest'
import { DEFAULT_DAILY_MINUTES_GOAL, DEFAULT_DAILY_NEW_WORD_GOAL } from '@/types/progress'
import type {
  DailyStats,
  EnglishLevel,
  LearningGoal,
  ReviewLog,
  SimulationAttempt,
  StudySession,
  StudySessionInput,
  StudySessionPatch,
  UnitProgress,
  UserProfile,
  UserWordProgress,
} from '@/types/progress'

/** 游客模式固定使用本地档案 id；接入云端后对应账号 id */
export const GUEST_PROFILE_ID = 'local'

export type ProfilePatch = Partial<
  Pick<
    UserProfile,
    | 'learningGoals'
    | 'englishLevel'
    | 'activeWordbookId'
    | 'dailyNewWordGoal'
    | 'dailyMinutesGoal'
    | 'onboardingCompleted'
  >
>

export function createDefaultProfile(now: Date = new Date()): UserProfile {
  const timestamp = now.toISOString()
  return {
    id: GUEST_PROFILE_ID,
    learningGoals: [],
    englishLevel: null,
    activeWordbookId: null,
    dailyNewWordGoal: DEFAULT_DAILY_NEW_WORD_GOAL,
    dailyMinutesGoal: DEFAULT_DAILY_MINUTES_GOAL,
    onboardingCompleted: false,
    contentVersion: CONTENT_VERSION,
    createdAt: timestamp,
    updatedAt: timestamp,
  }
}

export interface OnboardingInput {
  learningGoals: LearningGoal[]
  englishLevel: EnglishLevel
  activeWordbookId: string | null
}

export interface UserProfileRepository {
  get(): Promise<UserProfile | undefined>
  savePatch(patch: ProfilePatch): Promise<UserProfile>
  completeOnboarding(input: OnboardingInput): Promise<UserProfile>
}

export interface SaveWordProgressOptions {
  /** 新学单词的本地日期键；传入时同事务把当天 wordsLearned +1 */
  countNewWordDateKey?: string
}

/** 用户单词学习记录（UserWords）：wordId 为主键，一个单词全局仅一条记录 */
export interface UserWordsRepository {
  list(): Promise<UserWordProgress[]>
  listFavorites(): Promise<UserWordProgress[]>
  getById(wordId: string): Promise<UserWordProgress | undefined>
  listByIds(wordIds: readonly string[]): Promise<UserWordProgress[]>
  countDue(now?: Date): Promise<number>
  save(record: UserWordProgress, options?: SaveWordProgressOptions): Promise<void>
  /** 删除单词学习记录；历史每日统计不回滚 */
  delete(wordId: string): Promise<void>
}

export interface SaveUnitProgressOptions {
  /** 完成一轮模拟时传入：同一事务累加当天模拟正确数与总题数 */
  simulationSummary?: { dateKey: string; correct: number; total: number }
  /** 单元首次完成时传入：同一事务更新每日完成单元数与场景完成数（仅首次计数） */
  unitCompletion?: { dateKey: string; sceneUnitIds: readonly string[] }
}

/** 单元级 id：`${sceneId}:${unitId}` */
export function getUnitProgressId(sceneId: string, unitId: string): string {
  return `${sceneId}:${unitId}`
}

/** 用户场景学习记录（UserScenarios）：沿用单元级记录，场景总进度由单元记录派生 */
export interface UserScenariosRepository {
  list(): Promise<UnitProgress[]>
  listByScene(sceneId: string): Promise<UnitProgress[]>
  getByUnit(sceneId: string, unitId: string): Promise<UnitProgress | undefined>
  /** 幂等创建：已存在时原样返回，不覆盖学习进度 */
  ensure(record: UnitProgress): Promise<UnitProgress>
  save(record: UnitProgress, options?: SaveUnitProgressOptions): Promise<void>
  /** 删除单元学习记录；历史每日统计不回滚 */
  deleteById(id: string): Promise<void>
}

export interface AddEffectiveStudyTimeInput {
  /** 已有学习会话 id；首次保存时为空，在同一事务内创建会话 */
  sessionId?: number
  /** 首次创建会话时的内容（effectiveSeconds 与 endedAt 由本次累加结果覆盖） */
  session?: StudySessionInput
  /** 按本地日期归属的本次新增有效秒数（正整数） */
  deltasByDate: Record<string, number>
  /** 本次保存时间（ISO 字符串） */
  at: string
}

/** 学习会话记录（StudySessions） */
export interface StudySessionsRepository {
  list(): Promise<StudySession[]>
  getById(id: number): Promise<StudySession | undefined>
  /** 按 startedAt 闭区间筛选，结果按开始时间升序 */
  listByRange(startedAtFrom: string, startedAtTo: string): Promise<StudySession[]>
  create(input: StudySessionInput): Promise<StudySession>
  update(id: number, patch: StudySessionPatch): Promise<StudySession>
  delete(id: number): Promise<void>
  /** 原子累加有效学习时长：会话用时 + 按日期分桶的每日有效时长 */
  addEffectiveTime(input: AddEffectiveStudyTimeInput): Promise<StudySession>
}

/** 每日汇总（只读；由各业务操作在同一事务内维护） */
export interface DailyStatsRepository {
  get(dateKey: string): Promise<DailyStats | undefined>
  list(): Promise<DailyStats[]>
  listByRange(fromDateKey: string, toDateKey: string): Promise<DailyStats[]>
}

export interface ReviewLogsRepository {
  /** 单词进度、复习历史与每日复习数在同一事务内写入 */
  saveResult(progress: UserWordProgress, log: Omit<ReviewLog, 'id'>, dateKey: string): Promise<void>
  listByWordId(wordId: string): Promise<ReviewLog[]>
  count(): Promise<number>
}

export interface SaveSimulationAttemptOptions {
  /** 模拟完成时传入：同一事务累加当天模拟正确数与总题数（仅首次完成计数） */
  simulationSummary?: { dateKey: string; correct: number; total: number }
}

export interface SimulationAttemptsRepository {
  listByUnit(sceneId: string, unitId: string): Promise<SimulationAttempt[]>
  getById(id: number): Promise<SimulationAttempt | undefined>
  getActive(sceneId: string, unitId: string): Promise<SimulationAttempt | undefined>
  getLatestCompleted(sceneId: string, unitId: string): Promise<SimulationAttempt | undefined>
  startDraft(attempt: Omit<SimulationAttempt, 'id'>): Promise<SimulationAttempt>
  save(attempt: SimulationAttempt, options?: SaveSimulationAttemptOptions): Promise<void>
  updateActiveDuration(
    attemptId: number,
    durationSeconds: number,
    now?: Date,
  ): Promise<SimulationAttempt | undefined>
  deleteById(id: number): Promise<void>
}

/**
 * 用户学习数据访问接口（游客模式下写入本地 IndexedDB）。
 * 未来接入 Supabase 时由云端适配器实现同一接口，并按登录用户 id 隔离数据。
 */
export interface UserDataRepository {
  profile: UserProfileRepository
  userWords: UserWordsRepository
  userScenarios: UserScenariosRepository
  studySessions: StudySessionsRepository
  dailyStats: DailyStatsRepository
  reviewLogs: ReviewLogsRepository
  simulationAttempts: SimulationAttemptsRepository
  /** 是否已有任意学习痕迹（单词进度、单元进度、学习会话、模拟或每日统计） */
  hasLearningRecords(): Promise<boolean>
}
