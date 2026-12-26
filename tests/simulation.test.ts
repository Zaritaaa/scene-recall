import 'fake-indexeddb/auto'
import { afterAll, beforeEach, describe, expect, it } from 'vitest'
import { db } from '@/data/db/database'
import { getSceneById, getSceneUnit, getWordById } from '@/data/repositories/content-repository'
import { getUnitProgress } from '@/data/repositories/scenario-repository'
import {
  getActiveSimulationAttempt,
  getLatestCompletedSimulationAttempt,
  getSimulationAttempt,
  getSimulationAttemptsByUnit,
  saveSimulationAttempt,
} from '@/data/repositories/simulation-repository'
import { getDailyStats } from '@/data/repositories/stats-repository'
import { getWordProgress } from '@/data/repositories/vocabulary-repository'
import { ensureUnitStarted } from '@/services/scenario'
import {
  applySimulationAnswerToAttempt,
  collectInvolvedWordIds,
  createSimulationAttempt,
  formatSimulationClock,
  formatSimulationDuration,
  getNextSimulationUnitId,
  loadSimulationState,
  persistSimulationDuration,
  startSimulation,
  submitSimulationRound,
} from '@/services/simulation'
import { toLocalDateKey } from '@/services/stats'
import { setWordFavorite } from '@/services/vocabulary'
import type { Scene, SceneUnit } from '@/types/content'
import type { SimulationAttempt } from '@/types/progress'

const NOW = new Date(2026, 11, 26, 10, 0, 0)
const COFFEE = 'coffee-shop'
const FIRST_UNIT = 'coffee-shop-placing-an-order'
const SECOND_UNIT = 'coffee-shop-choosing-milk'
const LAST_UNIT = 'coffee-shop-beyond-the-counter'
const UNIT_COUNT = 6
const ROUND_1 = 'u1-drink-choice'
const ROUND_2 = 'u1-snack-choice'
const ROUND_3 = 'u1-pickup-fill'

function at(seconds: number): Date {
  return new Date(NOW.getTime() + seconds * 1000)
}

function requireScene(sceneId: string): Scene {
  const scene = getSceneById(sceneId)
  if (!scene) throw new Error(`测试数据缺少场景：${sceneId}`)
  return scene
}

function requireUnit(sceneId: string, unitId: string): SceneUnit {
  const unit = getSceneUnit(sceneId, unitId)
  if (!unit) throw new Error(`测试数据缺少单元：${sceneId}/${unitId}`)
  return unit
}

function requireAttempt(value: SimulationAttempt | undefined): SimulationAttempt {
  if (!value) throw new Error('测试缺少模拟记录')
  return value
}

function unitIdWithKey(sceneId: string, unitId: string): string {
  return `${sceneId}:${unitId}`
}

describe('情景模拟规则（纯函数）', () => {
  it('汇总本次涉及单词：按各轮并集去重，全部缺失时退回单元单词', () => {
    const unit = requireUnit(COFFEE, FIRST_UNIT)
    expect(collectInvolvedWordIds(unit)).toEqual(['order', 'snack', 'menu'])

    const withoutRelatedIds: SceneUnit = {
      ...unit,
      simulation: {
        ...unit.simulation,
        rounds: unit.simulation.rounds.map((round) => ({ ...round, relatedWordIds: undefined })),
      },
    }
    expect(collectInvolvedWordIds(withoutRelatedIds)).toEqual(['order', 'menu', 'snack'])
  })

  it('下一个模拟单元：按场景单元顺序推进，最后一个与未知单元返回 null', () => {
    const scene = requireScene(COFFEE)
    expect(getNextSimulationUnitId(scene, FIRST_UNIT)).toBe(SECOND_UNIT)
    expect(getNextSimulationUnitId(scene, LAST_UNIT)).toBeNull()
    expect(getNextSimulationUnitId(scene, 'not-a-unit')).toBeNull()
  })

  it('创建模拟草稿：三题、零统计、记录涉及单词与起始时间', () => {
    const unit = requireUnit(COFFEE, FIRST_UNIT)
    const draft = createSimulationAttempt(unit, NOW)

    expect(draft).toMatchObject({
      sceneId: COFFEE,
      unitId: FIRST_UNIT,
      status: 'in_progress',
      answers: [],
      totalQuestions: 3,
      correctCount: 0,
      wrongCount: 0,
      accuracy: 0,
      involvedWordIds: ['order', 'snack', 'menu'],
      startedAt: NOW.toISOString(),
      updatedAt: NOW.toISOString(),
      durationSeconds: 0,
    })
    expect(draft.completedAt).toBeUndefined()
  })

  it('逐轮作答：答错/答对累计、归一化判分、用时取最大、完成后拒绝继续', () => {
    const unit = requireUnit(COFFEE, FIRST_UNIT)
    const base: SimulationAttempt = { ...createSimulationAttempt(unit, NOW), id: 1 }

    expect(applySimulationAnswerToAttempt(base, unit, ROUND_1, '   ')).toBeNull()
    expect(applySimulationAnswerToAttempt(base, unit, 'missing-round', 'x')).toBeNull()
    expect(
      applySimulationAnswerToAttempt(base, requireUnit(COFFEE, SECOND_UNIT), ROUND_1, 'x'),
    ).toBeNull()

    const first = applySimulationAnswerToAttempt(base, unit, ROUND_1, 'A large latte', {
      now: at(25),
      durationSeconds: 25.6,
    })
    if (!first) throw new Error('第一轮应可提交')
    expect(first.isCorrect).toBe(false)
    expect(first.completed).toBe(false)
    expect(first.attempt).toMatchObject({
      status: 'in_progress',
      answers: [{ roundId: ROUND_1, answer: 'A large latte', isCorrect: false }],
      totalQuestions: 3,
      correctCount: 0,
      wrongCount: 1,
      accuracy: 0,
      durationSeconds: 25,
      updatedAt: at(25).toISOString(),
    })
    expect(first.attempt.completedAt).toBeUndefined()

    expect(
      applySimulationAnswerToAttempt(first.attempt, unit, ROUND_1, 'A medium latte'),
    ).toBeNull()
    expect(applySimulationAnswerToAttempt(first.attempt, unit, ROUND_2, '')).toBeNull()

    const second = applySimulationAnswerToAttempt(
      first.attempt,
      unit,
      ROUND_2,
      'A blueberry muffin',
      {
        now: at(40),
        durationSeconds: 10,
      },
    )
    if (!second) throw new Error('第二轮应可提交')
    expect(second.isCorrect).toBe(true)
    expect(second.completed).toBe(false)
    expect(second.attempt).toMatchObject({
      status: 'in_progress',
      correctCount: 1,
      wrongCount: 1,
      accuracy: 33,
      durationSeconds: 25,
    })
    expect(second.attempt.answers).toHaveLength(2)

    const third = applySimulationAnswerToAttempt(
      second.attempt,
      unit,
      ROUND_3,
      '  THE   COUNTER! ',
      { now: at(66), durationSeconds: 65.9 },
    )
    if (!third) throw new Error('第三轮应可提交')
    expect(third.isCorrect).toBe(true)
    expect(third.completed).toBe(true)
    expect(third.attempt).toMatchObject({
      status: 'completed',
      correctCount: 2,
      wrongCount: 1,
      accuracy: 67,
      durationSeconds: 65,
      updatedAt: at(66).toISOString(),
      completedAt: at(66).toISOString(),
    })
    expect(third.attempt.answers).toHaveLength(3)

    expect(
      applySimulationAnswerToAttempt(third.attempt, unit, ROUND_3, 'counter', { now: at(70) }),
    ).toBeNull()
  })

  it('用时与计时器格式化', () => {
    expect(formatSimulationDuration(0)).toBe('0 秒')
    expect(formatSimulationDuration(45)).toBe('45 秒')
    expect(formatSimulationDuration(60)).toBe('1 分 00 秒')
    expect(formatSimulationDuration(65)).toBe('1 分 05 秒')
    expect(formatSimulationDuration(3600)).toBe('1 小时')
    expect(formatSimulationDuration(3660)).toBe('1 小时 1 分')
    expect(formatSimulationDuration(7320)).toBe('2 小时 2 分')
    expect(formatSimulationDuration(Number.NaN)).toBe('0 秒')
    expect(formatSimulationDuration(-5)).toBe('0 秒')

    expect(formatSimulationClock(0)).toBe('00:00')
    expect(formatSimulationClock(65)).toBe('01:05')
    expect(formatSimulationClock(3599)).toBe('59:59')
    expect(formatSimulationClock(3600)).toBe('1:00:00')
    expect(formatSimulationClock(3661)).toBe('1:01:01')
    expect(formatSimulationClock(Number.POSITIVE_INFINITY)).toBe('00:00')
    expect(formatSimulationClock(-1)).toBe('00:00')
  })
})

describe('情景模拟数据与流程（IndexedDB）', () => {
  beforeEach(async () => {
    if (!db.isOpen()) await db.open()
    await Promise.all(db.tables.map((table) => table.clear()))
  })

  afterAll(async () => {
    db.close()
    await db.delete()
  })

  it('页面状态：区分不存在、即将上线、准备中与可开始', async () => {
    expect(await loadSimulationState('unknown-scene', 'x')).toEqual({
      status: 'not-found',
      scene: null,
    })

    const comingSoon = await loadSimulationState('hotel', 'hotel-check-in')
    expect(comingSoon.status).toBe('coming-soon')
    if (comingSoon.status === 'coming-soon') expect(comingSoon.scene.id).toBe('hotel')

    const preparing = await loadSimulationState('restaurant', 'restaurant-ordering')
    expect(preparing.status).toBe('preparing')
    if (preparing.status === 'preparing') expect(preparing.scene.id).toBe('restaurant')

    const unitNotFound = await loadSimulationState(COFFEE, 'not-a-unit')
    expect(unitNotFound.status).toBe('not-found')
    if (unitNotFound.status === 'not-found') expect(unitNotFound.scene?.id).toBe(COFFEE)

    const first = await loadSimulationState(COFFEE, FIRST_UNIT)
    expect(first.status).toBe('ready')
    if (first.status !== 'ready') throw new Error('首个单元应可开始模拟')
    expect(first.data).toMatchObject({
      categoryName: '生活服务',
      unitIndex: 0,
      unitTotal: UNIT_COUNT,
      nextUnitId: SECOND_UNIT,
      activeAttempt: null,
      latestCompletedAttempt: null,
      completedAttemptCount: 0,
    })
    expect(first.data.scene.id).toBe(COFFEE)
    expect(first.data.unit.id).toBe(FIRST_UNIT)
    expect(first.data.involvedWords.map((word) => word.id)).toEqual(['order', 'snack', 'menu'])

    const last = await loadSimulationState(COFFEE, LAST_UNIT)
    expect(last.status).toBe('ready')
    if (last.status !== 'ready') throw new Error('最后一个单元应可开始模拟')
    expect(last.data.unitIndex).toBe(UNIT_COUNT - 1)
    expect(last.data.unitTotal).toBe(UNIT_COUNT)
    expect(last.data.nextUnitId).toBeNull()
  })

  it('完整流程：草稿保存与恢复、用时单调保存、完成统计且不改变单元与单词进度', async () => {
    const unitBefore = await ensureUnitStarted(COFFEE, FIRST_UNIT, NOW)
    await setWordFavorite('order', true, NOW)
    const wordBefore = await getWordProgress('order')
    expect(wordBefore).toBeDefined()
    expect(unitBefore).toMatchObject({
      id: unitIdWithKey(COFFEE, FIRST_UNIT),
      status: 'in_progress',
      currentStep: 1,
      completedSteps: [],
      attempts: 0,
      bestSimulationScore: null,
    })

    const started = await startSimulation(COFFEE, FIRST_UNIT, NOW)
    if (typeof started.id !== 'number') throw new Error('模拟草稿应写入自增 id')
    const attemptId = started.id
    expect(started).toMatchObject({
      status: 'in_progress',
      totalQuestions: 3,
      correctCount: 0,
      wrongCount: 0,
      accuracy: 0,
      involvedWordIds: ['order', 'snack', 'menu'],
      durationSeconds: 0,
    })
    expect((await getActiveSimulationAttempt(COFFEE, FIRST_UNIT))?.id).toBe(attemptId)
    expect(await getLatestCompletedSimulationAttempt(COFFEE, FIRST_UNIT)).toBeUndefined()
    expect((await getDailyStats(toLocalDateKey(NOW)))?.simulationTotal ?? 0).toBe(0)

    const readyWithDraft = await loadSimulationState(COFFEE, FIRST_UNIT)
    if (readyWithDraft.status !== 'ready') throw new Error('应处于可开始状态')
    expect(readyWithDraft.data.activeAttempt?.id).toBe(attemptId)
    expect(readyWithDraft.data.latestCompletedAttempt).toBeNull()
    expect(readyWithDraft.data.completedAttemptCount).toBe(0)
    expect(await getUnitProgress(unitIdWithKey(COFFEE, FIRST_UNIT))).toEqual(unitBefore)
    expect(await getWordProgress('order')).toEqual(wordBefore)

    const firstOutcome = await submitSimulationRound({
      sceneId: COFFEE,
      unitId: FIRST_UNIT,
      attemptId,
      roundId: ROUND_1,
      answer: 'A large latte',
      activeDurationSeconds: 25.6,
      now: at(26),
    })
    expect(firstOutcome.isCorrect).toBe(false)
    expect(firstOutcome.completed).toBe(false)

    const activeAfterFirst = await getActiveSimulationAttempt(COFFEE, FIRST_UNIT)
    expect(activeAfterFirst).toMatchObject({
      id: attemptId,
      status: 'in_progress',
      correctCount: 0,
      wrongCount: 1,
      durationSeconds: 25,
      answers: [{ roundId: ROUND_1, answer: 'A large latte', isCorrect: false }],
    })
    const resumed = await loadSimulationState(COFFEE, FIRST_UNIT)
    if (resumed.status !== 'ready') throw new Error('刷新后应处于可恢复状态')
    expect(resumed.data.activeAttempt?.answers).toHaveLength(1)
    expect(await getDailyStats(toLocalDateKey(NOW))).toMatchObject({
      simulationCorrect: 0,
      simulationTotal: 0,
    })

    await persistSimulationDuration(attemptId, 35, at(36))
    expect((await getSimulationAttempt(attemptId))?.durationSeconds).toBe(35)
    await persistSimulationDuration(attemptId, 20, at(40))
    await persistSimulationDuration(attemptId, -5, at(41))
    await persistSimulationDuration(attemptId, Number.NaN, at(42))
    expect((await getSimulationAttempt(attemptId))?.durationSeconds).toBe(35)

    const secondOutcome = await submitSimulationRound({
      sceneId: COFFEE,
      unitId: FIRST_UNIT,
      attemptId,
      roundId: ROUND_2,
      answer: 'A blueberry muffin',
      activeDurationSeconds: 40,
      now: at(50),
    })
    expect(secondOutcome.isCorrect).toBe(true)
    expect(secondOutcome.completed).toBe(false)
    expect(secondOutcome.attempt.durationSeconds).toBe(40)

    const completedOutcome = await submitSimulationRound({
      sceneId: COFFEE,
      unitId: FIRST_UNIT,
      attemptId,
      roundId: ROUND_3,
      answer: '  THE   COUNTER! ',
      activeDurationSeconds: 65.9,
      now: at(66),
    })
    expect(completedOutcome.isCorrect).toBe(true)
    expect(completedOutcome.completed).toBe(true)
    expect(completedOutcome.attempt).toMatchObject({
      id: attemptId,
      status: 'completed',
      correctCount: 2,
      wrongCount: 1,
      accuracy: 67,
      durationSeconds: 65,
      completedAt: at(66).toISOString(),
    })
    expect(await getActiveSimulationAttempt(COFFEE, FIRST_UNIT)).toBeUndefined()
    expect((await getLatestCompletedSimulationAttempt(COFFEE, FIRST_UNIT))?.id).toBe(attemptId)
    expect(await getSimulationAttemptsByUnit(COFFEE, FIRST_UNIT)).toHaveLength(1)

    const statsAfterFirst = await getDailyStats(toLocalDateKey(NOW))
    expect(statsAfterFirst).toMatchObject({
      wordsLearned: 1,
      wordsReviewed: 0,
      simulationCorrect: 2,
      simulationTotal: 3,
      unitsCompleted: 0,
    })
    expect(await getUnitProgress(unitIdWithKey(COFFEE, FIRST_UNIT))).toEqual(unitBefore)
    expect(await getWordProgress('order')).toEqual(wordBefore)

    await expect(
      submitSimulationRound({
        sceneId: COFFEE,
        unitId: FIRST_UNIT,
        attemptId,
        roundId: ROUND_3,
        answer: 'counter',
        activeDurationSeconds: 70,
        now: at(70),
      }),
    ).rejects.toThrow('这道题已经提交过了')

    const completedAttempt = requireAttempt(await getSimulationAttempt(attemptId))
    await saveSimulationAttempt(completedAttempt, {
      simulationSummary: { dateKey: toLocalDateKey(NOW), correct: 2, total: 3 },
    })
    expect(await getDailyStats(toLocalDateKey(NOW))).toMatchObject({
      simulationCorrect: 2,
      simulationTotal: 3,
    })

    const retryOne = await startSimulation(COFFEE, FIRST_UNIT, at(100))
    if (typeof retryOne.id !== 'number') throw new Error('重新开始应写入自增 id')
    expect(retryOne.id).not.toBe(attemptId)
    expect(retryOne).toMatchObject({ status: 'in_progress', answers: [], accuracy: 0 })
    expect(await getSimulationAttemptsByUnit(COFFEE, FIRST_UNIT)).toHaveLength(2)
    expect((await getSimulationAttempt(attemptId))?.status).toBe('completed')

    const retryTwo = await startSimulation(COFFEE, FIRST_UNIT, at(110))
    if (typeof retryTwo.id !== 'number') throw new Error('再次重新开始应写入自增 id')
    expect(retryTwo.id).not.toBe(retryOne.id)
    const attemptsAfterRestart = await getSimulationAttemptsByUnit(COFFEE, FIRST_UNIT)
    expect(attemptsAfterRestart).toHaveLength(2)
    expect(await getSimulationAttempt(retryOne.id)).toBeUndefined()
    expect((await getSimulationAttempt(attemptId))?.status).toBe('completed')

    const retryAnswers = [
      { roundId: ROUND_1, answer: 'A medium latte' },
      { roundId: ROUND_2, answer: 'A blueberry muffin' },
      { roundId: ROUND_3, answer: 'counter' },
    ]
    let lastOutcome = null
    for (const [index, item] of retryAnswers.entries()) {
      lastOutcome = await submitSimulationRound({
        sceneId: COFFEE,
        unitId: FIRST_UNIT,
        attemptId: retryTwo.id,
        roundId: item.roundId,
        answer: item.answer,
        activeDurationSeconds: 10 + index * 5,
        now: at(120 + index * 10),
      })
      expect(lastOutcome.isCorrect).toBe(true)
      expect(lastOutcome.completed).toBe(index === retryAnswers.length - 1)
    }
    expect(lastOutcome?.attempt).toMatchObject({
      id: retryTwo.id,
      status: 'completed',
      correctCount: 3,
      wrongCount: 0,
      accuracy: 100,
    })

    expect(await getDailyStats(toLocalDateKey(NOW))).toMatchObject({
      wordsLearned: 1,
      wordsReviewed: 0,
      simulationCorrect: 5,
      simulationTotal: 6,
      unitsCompleted: 0,
    })
    expect(await getActiveSimulationAttempt(COFFEE, FIRST_UNIT)).toBeUndefined()
    expect((await getLatestCompletedSimulationAttempt(COFFEE, FIRST_UNIT))?.id).toBe(retryTwo.id)

    const finalReady = await loadSimulationState(COFFEE, FIRST_UNIT)
    if (finalReady.status !== 'ready') throw new Error('完成后页面应保持可开始状态')
    expect(finalReady.data.activeAttempt).toBeNull()
    expect(finalReady.data.latestCompletedAttempt?.id).toBe(retryTwo.id)
    expect(finalReady.data.latestCompletedAttempt?.accuracy).toBe(100)
    expect(finalReady.data.completedAttemptCount).toBe(2)

    expect(await getUnitProgress(unitIdWithKey(COFFEE, FIRST_UNIT))).toEqual(unitBefore)
    expect(await getWordProgress('order')).toEqual(wordBefore)
    expect(await getWordProgress('order')).toMatchObject({
      phase: 'learning',
      isFavorite: true,
      consecutiveCorrect: 0,
      intervalDays: 1,
      nextReviewAt: wordBefore?.nextReviewAt,
    })
    expect(wordBefore?.lastReviewedAt).toBeUndefined()
    expect((await getWordProgress('order'))?.lastReviewedAt).toBeUndefined()
    expect(await getWordProgress('snack')).toBeUndefined()
    expect(await getWordProgress('menu')).toBeUndefined()
    expect(getWordById('order')?.id).toBe('order')
  })

  it('错误处理：非法场景/单元、缺失记录与无效回合给出明确提示', async () => {
    await expect(startSimulation('hotel', 'hotel-check-in', NOW)).rejects.toThrow(
      '情景模拟内容不存在',
    )
    await expect(startSimulation('restaurant', 'restaurant-ordering', NOW)).rejects.toThrow(
      '情景模拟内容不存在',
    )
    await expect(startSimulation('unknown-scene', 'unit', NOW)).rejects.toThrow(
      '情景模拟内容不存在',
    )

    const started = await startSimulation(COFFEE, FIRST_UNIT, NOW)
    const attemptId = started.id
    if (typeof attemptId !== 'number') throw new Error('模拟草稿应写入自增 id')

    await expect(
      submitSimulationRound({
        sceneId: COFFEE,
        unitId: FIRST_UNIT,
        attemptId: 99999,
        roundId: ROUND_1,
        answer: 'A medium latte',
        activeDurationSeconds: 5,
        now: at(5),
      }),
    ).rejects.toThrow('模拟记录不存在，请重新开始')

    await expect(
      submitSimulationRound({
        sceneId: COFFEE,
        unitId: SECOND_UNIT,
        attemptId,
        roundId: ROUND_1,
        answer: 'A medium latte',
        activeDurationSeconds: 5,
        now: at(5),
      }),
    ).rejects.toThrow('模拟记录不存在，请重新开始')

    await expect(
      submitSimulationRound({
        sceneId: COFFEE,
        unitId: 'not-a-unit',
        attemptId,
        roundId: ROUND_1,
        answer: 'A medium latte',
        activeDurationSeconds: 5,
        now: at(5),
      }),
    ).rejects.toThrow('情景模拟内容不存在')

    await expect(
      submitSimulationRound({
        sceneId: COFFEE,
        unitId: FIRST_UNIT,
        attemptId,
        roundId: 'missing-round',
        answer: 'A medium latte',
        activeDurationSeconds: 5,
        now: at(5),
      }),
    ).rejects.toThrow('这道题暂时无法提交，请稍后再试')

    await expect(
      submitSimulationRound({
        sceneId: COFFEE,
        unitId: FIRST_UNIT,
        attemptId,
        roundId: ROUND_1,
        answer: '   ',
        activeDurationSeconds: 5,
        now: at(5),
      }),
    ).rejects.toThrow('这道题暂时无法提交，请稍后再试')

    const unchanged = requireAttempt(await getSimulationAttempt(attemptId))
    expect(unchanged.answers).toEqual([])
    expect(await getDailyStats(toLocalDateKey(NOW))).toBeUndefined()
  })
})
