import { toLocalDateKey } from '@/services/stats'

/** D8：连续无操作达到 60 秒自动暂停计时 */
export const IDLE_PAUSE_MS = 60_000
/** 学习过程中定时保存的间隔 */
export const TIME_SAVE_INTERVAL_MS = 5_000
/** 计时器检查间隔 */
export const TRACKER_TICK_MS = 1_000

export interface ActiveWindowState {
  /** 最近一次用户操作（或恢复学习）的时间戳 */
  lastActivityAt: number
  /** 已结算到的时间点；下一次只累计 [accountedUntil, end] */
  accountedUntil: number
}

export interface ActiveWindowStep {
  state: ActiveWindowState | null
  /** 本次需要累计的区间起点（毫秒）；无需累计时为 null */
  startMs: number | null
  /** 本次需要累计的区间终点（毫秒）；无需累计时为 null */
  endMs: number | null
  /** 是否因空闲超时或主动暂停而结束当前活动窗口 */
  paused: boolean
}

export interface ConsumedSeconds {
  /** 已经凑成整秒、可写入每日统计的秒数（按本地日期） */
  secondsByDate: Record<string, number>
  /** 不足 1 秒的余数（毫秒），保留到下次结算 */
  remainingMsByDate: Record<string, number>
}

function emptyStep(paused = false): ActiveWindowStep {
  return { state: null, startMs: null, endMs: null, paused }
}

/**
 * 把 [startMs, endMs) 内的时间按本地自然日拆分，跨零点时分别归属到对应日期。
 * 使用本地午夜边界，兼容夏令时导致的 23/25 小时日。
 */
export function allocateMsByLocalDate(startMs: number, endMs: number): Record<string, number> {
  const result: Record<string, number> = {}
  if (!Number.isFinite(startMs) || !Number.isFinite(endMs) || endMs <= startMs) return result

  let cursor = startMs
  while (cursor < endMs) {
    const current = new Date(cursor)
    const nextMidnight = new Date(
      current.getFullYear(),
      current.getMonth(),
      current.getDate() + 1,
    ).getTime()
    const segmentEnd = Math.min(endMs, nextMidnight)
    if (segmentEnd <= cursor) break
    const dateKey = toLocalDateKey(current)
    result[dateKey] = (result[dateKey] ?? 0) + (segmentEnd - cursor)
    cursor = segmentEnd
  }
  return result
}

/**
 * 把累计的毫秒按日期换算成整秒：只消费满 1 秒的部分，余数继续留在桶里，
 * 避免每次定时保存都因向下取整而损失时间。
 */
export function consumeWholeSeconds(pendingMsByDate: Record<string, number>): ConsumedSeconds {
  const secondsByDate: Record<string, number> = {}
  const remainingMsByDate: Record<string, number> = {}
  for (const [dateKey, rawMs] of Object.entries(pendingMsByDate)) {
    if (!Number.isFinite(rawMs) || rawMs <= 0) continue
    const ms = Math.floor(rawMs)
    const seconds = Math.floor(ms / 1000)
    const remainder = ms - seconds * 1000
    if (seconds > 0) secondsByDate[dateKey] = seconds
    if (remainder > 0) remainingMsByDate[dateKey] = remainder
  }
  return { secondsByDate, remainingMsByDate }
}

/** 页面可见且可计时时开始一个活动窗口：从 nowMs 起算，并视为一次活动 */
export function beginActiveWindow(nowMs: number): ActiveWindowState {
  return { lastActivityAt: nowMs, accountedUntil: nowMs }
}

/** 记录一次用户操作；若窗口已因空闲暂停，则从这次操作重新开始计时 */
export function markActivity(state: ActiveWindowState | null, nowMs: number): ActiveWindowState {
  if (!state) return beginActiveWindow(nowMs)
  return { ...state, lastActivityAt: Math.max(state.lastActivityAt, nowMs) }
}

/**
 * 推进活动窗口到 nowMs：结算截至 min(nowMs, lastActivityAt + idlePauseMs) 的时间。
 * 到达空闲上限后自动暂停（state 变为 null），后续时间不再累计。
 */
export function advanceActiveWindow(
  state: ActiveWindowState | null,
  nowMs: number,
  idlePauseMs: number = IDLE_PAUSE_MS,
): ActiveWindowStep {
  if (!state) return emptyStep(false)
  const deadline = state.lastActivityAt + idlePauseMs
  const endMs = Math.min(nowMs, deadline)
  const paused = nowMs >= deadline
  if (endMs <= state.accountedUntil) {
    return { state: paused ? null : state, startMs: null, endMs: null, paused }
  }
  return {
    state: paused ? null : { ...state, accountedUntil: endMs },
    startMs: state.accountedUntil,
    endMs,
    paused,
  }
}

/**
 * 立即暂停并结算当前窗口（切到后台、离开页面或停止计时时使用）。
 * 最多只结算到空闲上限，不会把超过 60 秒无操作的时间算进去。
 */
export function pauseActiveWindow(
  state: ActiveWindowState | null,
  nowMs: number,
  idlePauseMs: number = IDLE_PAUSE_MS,
): ActiveWindowStep {
  if (!state) return emptyStep(false)
  const endMs = Math.min(nowMs, state.lastActivityAt + idlePauseMs)
  if (endMs <= state.accountedUntil) return emptyStep(true)
  return {
    state: null,
    startMs: state.accountedUntil,
    endMs,
    paused: true,
  }
}
