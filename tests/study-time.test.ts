import { describe, expect, it } from 'vitest'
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
} from '@/services/study-time'

describe('D8 有效学习时长纯逻辑', () => {
  it('活动窗口与保存参数符合 D8 规则', () => {
    expect(IDLE_PAUSE_MS).toBe(60_000)
    expect(TIME_SAVE_INTERVAL_MS).toBe(5_000)
    expect(TRACKER_TICK_MS).toBe(1_000)
  })

  describe('按本地日期拆分时间', () => {
    it('跨零点时把区间精确拆分到相邻两天', () => {
      const start = new Date(2026, 11, 25, 23, 59, 50).getTime()
      const end = new Date(2026, 11, 26, 0, 0, 10).getTime()
      expect(allocateMsByLocalDate(start, end)).toEqual({
        '2026-12-25': 10_000,
        '2026-12-26': 10_000,
      })
    })

    it('跨年零点同样按本地日期归属', () => {
      const start = new Date(2026, 11, 31, 23, 59, 30).getTime()
      const end = new Date(2027, 0, 1, 0, 0, 20).getTime()
      expect(allocateMsByLocalDate(start, end)).toEqual({
        '2026-12-31': 30_000,
        '2027-01-01': 20_000,
      })
    })

    it('同一天内的区间只归属当天；非法或空区间返回空对象', () => {
      const start = new Date(2026, 11, 26, 10, 0, 0).getTime()
      expect(allocateMsByLocalDate(start, start + 12_345)).toEqual({
        '2026-12-26': 12_345,
      })
      expect(allocateMsByLocalDate(start, start)).toEqual({})
      expect(allocateMsByLocalDate(start + 1000, start)).toEqual({})
      expect(allocateMsByLocalDate(Number.NaN, start)).toEqual({})
      expect(allocateMsByLocalDate(start, Number.POSITIVE_INFINITY)).toEqual({})
    })
  })

  describe('整秒消费与余数保留', () => {
    it('只消费满 1 秒的部分，余数保留到下次结算且不丢时间', () => {
      const first = consumeWholeSeconds({ '2026-12-25': 1_500, '2026-12-26': 999 })
      expect(first.secondsByDate).toEqual({ '2026-12-25': 1 })
      expect(first.remainingMsByDate).toEqual({ '2026-12-25': 500, '2026-12-26': 999 })

      const second = consumeWholeSeconds({
        ...first.remainingMsByDate,
        '2026-12-25': (first.remainingMsByDate['2026-12-25'] ?? 0) + 500,
        '2026-12-26': (first.remainingMsByDate['2026-12-26'] ?? 0) + 1,
      })
      expect(second.secondsByDate).toEqual({ '2026-12-25': 1, '2026-12-26': 1 })
      expect(second.remainingMsByDate).toEqual({})
    })

    it('跨日桶各自取整，忽略非正数与非法值', () => {
      const consumed = consumeWholeSeconds({
        '2026-12-25': 2_950,
        '2026-12-26': 1_001,
        '2026-12-27': 0,
        '2026-12-28': -500,
        '2026-12-29': Number.NaN,
      })
      expect(consumed.secondsByDate).toEqual({ '2026-12-25': 2, '2026-12-26': 1 })
      expect(consumed.remainingMsByDate).toEqual({ '2026-12-25': 950, '2026-12-26': 1 })
    })
  })

  describe('活动窗口状态机', () => {
    it('有操作才累计：开始窗口后按经过时间结算并推进已结算位置', () => {
      const started = beginActiveWindow(1_000)
      expect(started).toEqual({ lastActivityAt: 1_000, accountedUntil: 1_000 })

      const firstStep = advanceActiveWindow(started, 31_000)
      expect(firstStep).toEqual({
        state: { lastActivityAt: 1_000, accountedUntil: 31_000 },
        startMs: 1_000,
        endMs: 31_000,
        paused: false,
      })

      const noElapsed = advanceActiveWindow(firstStep.state, 31_000)
      expect(noElapsed).toEqual({
        state: { lastActivityAt: 1_000, accountedUntil: 31_000 },
        startMs: null,
        endMs: null,
        paused: false,
      })
    })

    it('新操作刷新 60 秒空闲期限，持续学习不会提前暂停', () => {
      const started = beginActiveWindow(0)
      const first = advanceActiveWindow(started, 30_000)
      expect(first.startMs).toBe(0)
      expect(first.endMs).toBe(30_000)

      const active = markActivity(first.state, 50_000)
      expect(active).toEqual({ lastActivityAt: 50_000, accountedUntil: 30_000 })

      // 距离最近一次操作 50 秒，仍在 60 秒窗口内
      const second = advanceActiveWindow(active, 100_000)
      expect(second).toEqual({
        state: { lastActivityAt: 50_000, accountedUntil: 100_000 },
        startMs: 30_000,
        endMs: 100_000,
        paused: false,
      })

      // 到达 lastActivityAt + 60000 的瞬间结算并自动暂停
      const third = advanceActiveWindow(second.state, 110_000)
      expect(third).toEqual({
        state: null,
        startMs: 100_000,
        endMs: 110_000,
        paused: true,
      })
    })

    it('60 秒无操作自动暂停，之后的时间不再累计', () => {
      const started = beginActiveWindow(0)
      const at30 = advanceActiveWindow(started, 30_000)
      expect(at30.startMs).toBe(0)
      expect(at30.endMs).toBe(30_000)

      const at60 = advanceActiveWindow(at30.state, 60_000)
      expect(at60).toEqual({
        state: null,
        startMs: 30_000,
        endMs: 60_000,
        paused: true,
      })

      const afterwards = advanceActiveWindow(at60.state, 180_000)
      expect(afterwards).toEqual({
        state: null,
        startMs: null,
        endMs: null,
        paused: false,
      })
    })

    it('后台节流导致延迟检查时，最多只结算到空闲上限', () => {
      const started = beginActiveWindow(10_000)
      // 模拟 3 分钟后才检查：只计到 10_000 + 60_000
      const delayed = advanceActiveWindow(started, 190_000)
      expect(delayed).toEqual({
        state: null,
        startMs: 10_000,
        endMs: 70_000,
        paused: true,
      })
    })

    it('暂停后的新操作重新开启窗口；markActivity 对空窗口也会开始计时', () => {
      const started = beginActiveWindow(0)
      const paused = advanceActiveWindow(started, 70_000)
      expect(paused).toMatchObject({ state: null, startMs: 0, endMs: 60_000, paused: true })

      const resumed = markActivity(paused.state, 80_000)
      expect(resumed).toEqual({ lastActivityAt: 80_000, accountedUntil: 80_000 })

      const next = advanceActiveWindow(resumed, 85_000)
      expect(next).toMatchObject({ startMs: 80_000, endMs: 85_000, paused: false })

      const fresh = markActivity(null, 5_000)
      expect(fresh).toEqual({ lastActivityAt: 5_000, accountedUntil: 5_000 })
    })

    it('主动暂停（切后台 / 离开页面）立即结算并结束窗口，且不超过空闲上限', () => {
      const started = beginActiveWindow(0)
      const at20 = advanceActiveWindow(started, 20_000)
      const paused = pauseActiveWindow(at20.state, 25_000)
      expect(paused).toEqual({ state: null, startMs: 20_000, endMs: 25_000, paused: true })

      // 已空闲 90 秒才切后台：只结算到 60 秒上限
      const stale = beginActiveWindow(0)
      const capped = pauseActiveWindow({ lastActivityAt: 0, accountedUntil: 10_000 }, 90_000)
      expect(capped).toEqual({ state: null, startMs: 10_000, endMs: 60_000, paused: true })

      const noElapsed = pauseActiveWindow(stale, 0)
      expect(noElapsed).toEqual({ state: null, startMs: null, endMs: null, paused: true })
      expect(pauseActiveWindow(null, 10_000)).toEqual({
        state: null,
        startMs: null,
        endMs: null,
        paused: false,
      })
    })
  })
})
