import type { AddEffectiveStudyTimeInput } from '@/data/contracts/user-data-repository'
import { db } from '@/data/db/database'
import type {
  DailyStats,
  StudySession,
  StudySessionInput,
  StudySessionPatch,
} from '@/types/progress'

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

function compareSessions(a: StudySession, b: StudySession): number {
  if (a.startedAt !== b.startedAt) return a.startedAt < b.startedAt ? -1 : 1
  return (a.id ?? 0) - (b.id ?? 0)
}

/** 全部学习会话，按开始时间升序 */
export async function getAllStudySessions(): Promise<StudySession[]> {
  const sessions = await db.studySessions.toArray()
  return sessions.sort(compareSessions)
}

export async function getStudySession(id: number): Promise<StudySession | undefined> {
  return db.studySessions.get(id)
}

/** 按 startedAt 闭区间筛选（ISO 字符串按 UTC 比较），结果按开始时间升序 */
export async function getStudySessionsByRange(
  startedAtFrom: string,
  startedAtTo: string,
): Promise<StudySession[]> {
  if (startedAtFrom > startedAtTo) return []
  const sessions = await db.studySessions
    .where('startedAt')
    .between(startedAtFrom, startedAtTo, true, true)
    .toArray()
  return sessions.sort(compareSessions)
}

export async function createStudySession(input: StudySessionInput): Promise<StudySession> {
  const id = await db.studySessions.add(input)
  return { ...input, id }
}

export async function updateStudySession(
  id: number,
  patch: StudySessionPatch,
): Promise<StudySession> {
  return db.transaction('rw', db.studySessions, async () => {
    const existing = await db.studySessions.get(id)
    if (!existing) throw new Error('学习记录不存在')
    const next: StudySession = { ...existing, ...patch, id }
    await db.studySessions.put(next)
    return next
  })
}

export async function deleteStudySession(id: number): Promise<void> {
  await db.studySessions.delete(id)
}

/**
 * 原子累加有效学习时长：会话的 effectiveSeconds / endedAt 与各日期的
 * dailyStats.effectiveSeconds 在同一事务内更新；首次保存时才创建会话。
 */
export async function addEffectiveStudyTime(
  input: AddEffectiveStudyTimeInput,
): Promise<StudySession> {
  return db.transaction('rw', db.studySessions, db.dailyStats, async () => {
    const safeDeltas: [string, number][] = Object.entries(input.deltasByDate)
      .filter(
        ([dateKey, seconds]) =>
          /^\d{4}-\d{2}-\d{2}$/.test(dateKey) && Number.isFinite(seconds) && seconds > 0,
      )
      .map(([dateKey, seconds]): [string, number] => [dateKey, Math.floor(seconds)])
      .filter(([, seconds]) => seconds > 0)
    const totalDelta = safeDeltas.reduce((sum, [, seconds]) => sum + seconds, 0)

    let saved: StudySession
    if (typeof input.sessionId === 'number') {
      const existing = await db.studySessions.get(input.sessionId)
      if (!existing) throw new Error('学习记录不存在')
      saved = {
        ...existing,
        effectiveSeconds: existing.effectiveSeconds + totalDelta,
        endedAt: input.at,
        id: existing.id,
      }
      await db.studySessions.put(saved)
    } else {
      if (!input.session) throw new Error('缺少学习会话内容')
      const payload: StudySessionInput = {
        ...input.session,
        effectiveSeconds: totalDelta,
        endedAt: input.at,
      }
      const id = await db.studySessions.add(payload)
      saved = { ...payload, id }
    }

    for (const [dateKey, seconds] of safeDeltas) {
      const existing = await db.dailyStats.get(dateKey)
      const base = existing ? { ...existing } : createEmptyDailyStats(dateKey)
      await db.dailyStats.put({ ...base, effectiveSeconds: base.effectiveSeconds + seconds })
    }

    return saved
  })
}
