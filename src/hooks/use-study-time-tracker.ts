import { useEffect } from 'react'
import { persistEffectiveStudyTime } from '@/services/study-session'
import {
  advanceActiveWindow,
  allocateMsByLocalDate,
  beginActiveWindow,
  consumeWholeSeconds,
  IDLE_PAUSE_MS,
  markActivity,
  pauseActiveWindow,
  TIME_SAVE_INTERVAL_MS,
  TRACKER_TICK_MS,
  type ActiveWindowState,
} from '@/services/study-time'
import type { SceneId, UnitId } from '@/types/content'
import type { StudySessionInput, StudySessionType } from '@/types/progress'

export interface UseStudyTimeTrackerOptions {
  type: StudySessionType
  /** 仅当对应学习内容真正可学习时为 true；否则自动暂停并结束本次计时 */
  enabled: boolean
  sceneId?: SceneId
  unitId?: UnitId
}

const ACTIVITY_EVENTS = [
  'pointerdown',
  'pointermove',
  'keydown',
  'wheel',
  'touchstart',
  'scroll',
] as const

/**
 * D8 有效学习时长追踪：
 * - 只在启用且页面可见时计时，有操作才累计；
 * - 任意操作刷新 60 秒空闲窗口，超过 60 秒无操作自动暂停，下一次操作重新开始；
 * - 切标签页/最小化立即暂停并保存，回到页面恢复计时；
 * - 每 5 秒定时保存，暂停、离开页面与卸载时立即保存；
 * - 跨零点按本地日期拆分，分别写入对应的 dailyStats.effectiveSeconds；
 * - 首次产生整秒有效时长时才创建 StudySession，避免 StrictMode 下产生空记录。
 */
export function useStudyTimeTracker({
  type,
  enabled,
  sceneId,
  unitId,
}: UseStudyTimeTrackerOptions): void {
  useEffect(() => {
    if (!enabled) return

    const startedAtMs = Date.now()
    const sessionStartedAt = new Date(startedAtMs).toISOString()
    let activeWindow: ActiveWindowState | null =
      document.visibilityState === 'hidden' ? null : beginActiveWindow(startedAtMs)
    let pendingMsByDate: Record<string, number> = {}
    let sessionId: number | null = null
    let lastSaveAtMs = startedAtMs
    let flushQueue: Promise<void> = Promise.resolve()

    function addInterval(startMs: number, endMs: number) {
      const buckets = allocateMsByLocalDate(startMs, endMs)
      for (const [dateKey, ms] of Object.entries(buckets)) {
        pendingMsByDate[dateKey] = (pendingMsByDate[dateKey] ?? 0) + ms
      }
    }

    function settleTo(nowMs: number): boolean {
      if (!activeWindow) return false
      const step = advanceActiveWindow(activeWindow, nowMs, IDLE_PAUSE_MS)
      if (step.startMs !== null && step.endMs !== null) addInterval(step.startMs, step.endMs)
      activeWindow = step.state
      return step.paused
    }

    function pauseAt(nowMs: number) {
      if (!activeWindow) return
      const step = pauseActiveWindow(activeWindow, nowMs, IDLE_PAUSE_MS)
      if (step.startMs !== null && step.endMs !== null) addInterval(step.startMs, step.endMs)
      activeWindow = null
    }

    function enqueueFlush(nowMs: number, final: boolean) {
      const at = new Date(nowMs).toISOString()
      flushQueue = flushQueue
        .then(async () => {
          const consumed = consumeWholeSeconds(pendingMsByDate)
          pendingMsByDate = consumed.remainingMsByDate
          const secondsByDate = consumed.secondsByDate
          const totalSeconds = Object.values(secondsByDate).reduce((sum, value) => sum + value, 0)
          if (totalSeconds <= 0 && !(final && sessionId !== null)) return

          const session: StudySessionInput | undefined =
            sessionId === null
              ? {
                  type,
                  startedAt: sessionStartedAt,
                  endedAt: at,
                  effectiveSeconds: 0,
                  ...(sceneId ? { sceneId } : {}),
                  ...(unitId ? { unitId } : {}),
                  wordsLearned: 0,
                  wordsReviewed: 0,
                  simulationCorrect: 0,
                  simulationTotal: 0,
                }
              : undefined

          try {
            const result = await persistEffectiveStudyTime({
              sessionId: sessionId ?? undefined,
              session,
              secondsByDate,
              now: new Date(nowMs),
            })
            if (sessionId === null && result.session.id !== undefined) {
              sessionId = result.session.id
            }
          } catch (error) {
            console.error('[study-time] 保存有效学习时长失败', error)
            for (const [dateKey, seconds] of Object.entries(secondsByDate)) {
              pendingMsByDate[dateKey] = (pendingMsByDate[dateKey] ?? 0) + seconds * 1000
            }
          }
        })
        .catch((error: unknown) => {
          console.error('[study-time] 学习时长保存队列异常', error)
        })
    }

    function handleActivity() {
      const nowMs = Date.now()
      if (!activeWindow) {
        activeWindow = beginActiveWindow(nowMs)
        return
      }
      if (nowMs - activeWindow.lastActivityAt > IDLE_PAUSE_MS) {
        // 计时器可能因后台节流尚未触发暂停：先结算到旧窗口的空闲上限，再从本次操作重新计时
        settleTo(nowMs)
        activeWindow = beginActiveWindow(nowMs)
        return
      }
      activeWindow = markActivity(activeWindow, nowMs)
    }

    function handleVisibilityChange() {
      const nowMs = Date.now()
      if (document.visibilityState === 'hidden') {
        pauseAt(nowMs)
        enqueueFlush(nowMs, false)
      } else {
        activeWindow = beginActiveWindow(nowMs)
      }
    }

    function handlePageHide() {
      const nowMs = Date.now()
      pauseAt(nowMs)
      enqueueFlush(nowMs, true)
    }

    function handlePageShow(event: PageTransitionEvent) {
      if (!event.persisted) return
      const nowMs = Date.now()
      if (document.visibilityState !== 'hidden' && !activeWindow) {
        activeWindow = beginActiveWindow(nowMs)
      }
    }

    function tick() {
      const nowMs = Date.now()
      const pausedByIdle = settleTo(nowMs)
      if (pausedByIdle) {
        lastSaveAtMs = nowMs
        enqueueFlush(nowMs, false)
        return
      }
      if (nowMs - lastSaveAtMs >= TIME_SAVE_INTERVAL_MS) {
        lastSaveAtMs = nowMs
        enqueueFlush(nowMs, false)
      }
    }

    const timerId = window.setInterval(tick, TRACKER_TICK_MS)
    for (const eventName of ACTIVITY_EVENTS) {
      window.addEventListener(eventName, handleActivity, { passive: true })
    }
    document.addEventListener('visibilitychange', handleVisibilityChange)
    window.addEventListener('pagehide', handlePageHide)
    window.addEventListener('pageshow', handlePageShow)

    return () => {
      window.clearInterval(timerId)
      for (const eventName of ACTIVITY_EVENTS) {
        window.removeEventListener(eventName, handleActivity)
      }
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      window.removeEventListener('pagehide', handlePageHide)
      window.removeEventListener('pageshow', handlePageShow)

      const nowMs = Date.now()
      pauseAt(nowMs)
      enqueueFlush(nowMs, true)
    }
  }, [enabled, type, sceneId, unitId])
}
