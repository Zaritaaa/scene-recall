import { getDataAccess } from '@/data'
import {
  STUDY_SESSION_TYPES,
  type StudySession,
  type StudySessionInput,
  type StudySessionPatch,
} from '@/types/progress'

const DATE_KEY_PATTERN = /^\d{4}-\d{2}-\d{2}$/

function isValidDateKey(dateKey: string): boolean {
  if (!DATE_KEY_PATTERN.test(dateKey)) return false
  const [year, month, day] = dateKey.split('-').map(Number)
  if (year === undefined || month === undefined || day === undefined) return false
  const date = new Date(year, month - 1, day, 12)
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
}

function normalizeTimestamp(value: string, label: string): string {
  const time = new Date(value).getTime()
  if (Number.isNaN(time)) throw new Error(`${label}无效`)
  return new Date(time).toISOString()
}

function normalizeNonNegativeInt(value: number, label: string): number {
  if (!Number.isFinite(value) || value < 0) throw new Error(`${label}无效`)
  return Math.floor(value)
}

function normalizeStudySessionInput(input: StudySessionInput): StudySessionInput {
  if (!STUDY_SESSION_TYPES.includes(input.type)) throw new Error('学习类型无效')
  const startedAt = normalizeTimestamp(input.startedAt, '开始时间')
  const endedAt = normalizeTimestamp(input.endedAt, '结束时间')
  if (new Date(endedAt).getTime() < new Date(startedAt).getTime()) {
    throw new Error('结束时间不能早于开始时间')
  }
  const normalized: StudySessionInput = {
    type: input.type,
    startedAt,
    endedAt,
    effectiveSeconds: normalizeNonNegativeInt(input.effectiveSeconds, '有效学习时长'),
    wordsLearned: normalizeNonNegativeInt(input.wordsLearned, '新学单词数'),
    wordsReviewed: normalizeNonNegativeInt(input.wordsReviewed, '复习单词数'),
    simulationCorrect: normalizeNonNegativeInt(input.simulationCorrect, '模拟正确数'),
    simulationTotal: normalizeNonNegativeInt(input.simulationTotal, '模拟总题数'),
  }
  if (input.sceneId) normalized.sceneId = input.sceneId
  if (input.unitId) normalized.unitId = input.unitId
  return normalized
}

function toSessionInput(session: StudySession): StudySessionInput {
  return {
    type: session.type,
    startedAt: session.startedAt,
    endedAt: session.endedAt,
    effectiveSeconds: session.effectiveSeconds,
    ...(session.sceneId ? { sceneId: session.sceneId } : {}),
    ...(session.unitId ? { unitId: session.unitId } : {}),
    wordsLearned: session.wordsLearned,
    wordsReviewed: session.wordsReviewed,
    simulationCorrect: session.simulationCorrect,
    simulationTotal: session.simulationTotal,
  }
}

/** 校验并归一化按日期分桶的秒数：忽略非正数；非法日期或非整数秒会报错 */
export function normalizeSecondsByDate(
  secondsByDate: Record<string, number>,
): Record<string, number> {
  const normalized: Record<string, number> = {}
  for (const [dateKey, rawSeconds] of Object.entries(secondsByDate)) {
    if (!Number.isFinite(rawSeconds) || rawSeconds <= 0) continue
    if (!isValidDateKey(dateKey)) throw new Error(`学习日期无效：${dateKey}`)
    if (!Number.isInteger(rawSeconds)) throw new Error('有效学习秒数必须为整数')
    normalized[dateKey] = rawSeconds
  }
  return normalized
}

/** 新增一条学习会话记录（StudySessions） */
export async function createStudySession(input: StudySessionInput): Promise<StudySession> {
  const normalized = normalizeStudySessionInput(input)
  return getDataAccess().user.studySessions.create(normalized)
}

export async function getStudySession(id: number): Promise<StudySession | undefined> {
  if (!Number.isInteger(id) || id <= 0) return undefined
  return getDataAccess().user.studySessions.getById(id)
}

/** 读取全部学习会话，按开始时间升序 */
export async function listStudySessions(): Promise<StudySession[]> {
  return getDataAccess().user.studySessions.list()
}

/** 按开始时间闭区间筛选学习会话（入参可为任意合法时间字符串） */
export async function listStudySessionsByRange(
  startedAtFrom: string,
  startedAtTo: string,
): Promise<StudySession[]> {
  const from = normalizeTimestamp(startedAtFrom, '开始时间')
  const to = normalizeTimestamp(startedAtTo, '结束时间')
  return getDataAccess().user.studySessions.listByRange(from, to)
}

/** 修改一条学习会话记录；不存在的 id 会报错 */
export async function updateStudySession(
  id: number,
  patch: StudySessionPatch,
): Promise<StudySession> {
  if (!Number.isInteger(id) || id <= 0) throw new Error('学习记录不存在')
  const { user } = getDataAccess()
  const existing = await user.studySessions.getById(id)
  if (!existing) throw new Error('学习记录不存在')
  const candidate: StudySessionInput = { ...toSessionInput(existing), ...patch }
  const normalized = normalizeStudySessionInput(candidate)
  return user.studySessions.update(id, normalized)
}

export async function deleteStudySession(id: number): Promise<void> {
  if (!Number.isInteger(id) || id <= 0) return
  await getDataAccess().user.studySessions.delete(id)
}

export interface PersistEffectiveStudyTimeInput {
  /** 已有会话 id；首次保存时为空，由服务在同一事务内创建会话 */
  sessionId?: number
  /** 首次创建会话时的内容（有效秒数与结束时间由本次保存结果覆盖） */
  session?: StudySessionInput
  /** 本次新增的有效秒数（按本地日期归属） */
  secondsByDate: Record<string, number>
  now?: Date
}

/**
 * 保存有效学习时长：会话累计秒数、结束时间与按日期归属的每日有效时长
 * 在同一事务内写入；首次保存时才真正创建会话记录，避免产生空会话。
 */
export async function persistEffectiveStudyTime(
  input: PersistEffectiveStudyTimeInput,
): Promise<{ session: StudySession; addedSeconds: number }> {
  const now = input.now ?? new Date()
  const at = now.toISOString()
  const secondsByDate = normalizeSecondsByDate(input.secondsByDate)
  const addedSeconds = Object.values(secondsByDate).reduce((sum, seconds) => sum + seconds, 0)

  let session: StudySessionInput | undefined
  if (input.sessionId === undefined) {
    if (!input.session) throw new Error('缺少学习会话内容')
    if (addedSeconds <= 0) throw new Error('没有可保存的有效学习时长')
    const base = normalizeStudySessionInput(input.session)
    session = { ...base, effectiveSeconds: addedSeconds, endedAt: at }
  }

  const saved = await getDataAccess().user.studySessions.addEffectiveTime({
    sessionId: input.sessionId,
    session,
    deltasByDate: secondsByDate,
    at,
  })
  return { session: saved, addedSeconds }
}
