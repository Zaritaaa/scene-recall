import { getDataAccess } from '@/data'
import { gradeSimulationAnswer } from '@/services/scenario'
import { toLocalDateKey } from '@/services/stats'
import type { Scene, SceneUnit, WordId } from '@/types/content'
import type { SimulationAttempt } from '@/types/progress'
import type { SimulationAnswerOutcome, SimulationPageState } from '@/types/simulation'

/** 汇总本次模拟涉及的学习单词：取各轮 relatedWordIds 的并集，全部为空时退回单元核心单词 */
export function collectInvolvedWordIds(unit: SceneUnit): WordId[] {
  const wordIds: WordId[] = []
  const seen = new Set<WordId>()
  for (const round of unit.simulation.rounds) {
    for (const wordId of round.relatedWordIds ?? []) {
      if (seen.has(wordId)) continue
      seen.add(wordId)
      wordIds.push(wordId)
    }
  }
  if (wordIds.length > 0) return wordIds
  for (const item of unit.words) {
    if (seen.has(item.wordId)) continue
    seen.add(item.wordId)
    wordIds.push(item.wordId)
  }
  return wordIds
}

export function getNextSimulationUnitId(scene: Scene, unitId: string): string | null {
  const index = scene.unitIds.indexOf(unitId)
  if (index < 0) return null
  return scene.unitIds[index + 1] ?? null
}

export function createSimulationAttempt(
  unit: SceneUnit,
  now: Date = new Date(),
): Omit<SimulationAttempt, 'id'> {
  const timestamp = now.toISOString()
  return {
    sceneId: unit.sceneId,
    unitId: unit.id,
    status: 'in_progress',
    answers: [],
    totalQuestions: unit.simulation.rounds.length,
    correctCount: 0,
    wrongCount: 0,
    accuracy: 0,
    involvedWordIds: collectInvolvedWordIds(unit),
    startedAt: timestamp,
    updatedAt: timestamp,
    durationSeconds: 0,
  }
}

export interface ApplySimulationAnswerOptions {
  now?: Date
  /** 页面可见期间累计的本次模拟用时（秒） */
  durationSeconds?: number
}

/**
 * 纯函数：把一次作答写入模拟记录并重新汇总统计。
 * 已完成的记录、重复作答同一轮或不存在的回合都返回 null，由调用方决定如何提示。
 */
export function applySimulationAnswerToAttempt(
  attempt: SimulationAttempt,
  unit: SceneUnit,
  roundId: string,
  rawAnswer: string,
  options: ApplySimulationAnswerOptions = {},
): SimulationAnswerOutcome | null {
  if (attempt.status === 'completed') return null
  if (attempt.sceneId !== unit.sceneId || attempt.unitId !== unit.id) return null

  const round = unit.simulation.rounds.find((item) => item.id === roundId)
  if (!round) return null
  if (attempt.answers.some((item) => item.roundId === roundId)) return null

  const answer = rawAnswer.trim()
  if (!answer) return null

  const now = options.now ?? new Date()
  const timestamp = now.toISOString()
  const isCorrect = gradeSimulationAnswer(round.question, answer)
  const answers = [...attempt.answers, { roundId, answer, isCorrect }]
  const totalQuestions = unit.simulation.rounds.length
  const correctCount = answers.filter((item) => item.isCorrect).length
  const wrongCount = answers.length - correctCount
  const accuracy = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0
  const completed = totalQuestions > 0 && answers.length >= totalQuestions

  const requestedDuration = options.durationSeconds
  const durationSeconds =
    typeof requestedDuration === 'number' && Number.isFinite(requestedDuration)
      ? Math.max(attempt.durationSeconds, Math.max(0, Math.floor(requestedDuration)))
      : attempt.durationSeconds

  const next: SimulationAttempt = {
    ...attempt,
    status: completed ? 'completed' : 'in_progress',
    answers,
    totalQuestions,
    correctCount,
    wrongCount,
    accuracy,
    involvedWordIds:
      attempt.involvedWordIds.length > 0 ? attempt.involvedWordIds : collectInvolvedWordIds(unit),
    updatedAt: timestamp,
    durationSeconds,
  }
  if (completed) next.completedAt = timestamp
  else delete next.completedAt

  return { attempt: next, round, isCorrect, completed }
}

/** 把秒数格式化为成绩页可读用时，如“45 秒”“1 分 05 秒” */
export function formatSimulationDuration(totalSeconds: number): string {
  const seconds = Number.isFinite(totalSeconds) ? Math.max(0, Math.round(totalSeconds)) : 0
  const minutes = Math.floor(seconds / 60)
  const remainder = seconds % 60
  if (minutes === 0) return `${remainder} 秒`
  if (minutes >= 60) {
    const hours = Math.floor(minutes / 60)
    const restMinutes = minutes % 60
    return restMinutes > 0 ? `${hours} 小时 ${restMinutes} 分` : `${hours} 小时`
  }
  return `${minutes} 分 ${String(remainder).padStart(2, '0')} 秒`
}

/** 计时器展示用 mm:ss（超过 1 小时显示 hh:mm:ss） */
export function formatSimulationClock(totalSeconds: number): string {
  const seconds = Number.isFinite(totalSeconds) ? Math.max(0, Math.floor(totalSeconds)) : 0
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const remainder = seconds % 60
  const mm = String(minutes).padStart(2, '0')
  const ss = String(remainder).padStart(2, '0')
  return hours > 0 ? `${hours}:${mm}:${ss}` : `${mm}:${ss}`
}

/** 读取独立情景模拟页面状态：不可用场景给出明确空状态，可用时带上草稿与历史成绩 */
export async function loadSimulationState(
  sceneId: string,
  unitId: string,
): Promise<SimulationPageState> {
  const { content, user } = getDataAccess()
  const scene = await content.scenarios.getById(sceneId)
  if (!scene) return { status: 'not-found', scene: null }
  if (scene.status === 'coming_soon') return { status: 'coming-soon', scene }
  if (scene.unitIds.length === 0) return { status: 'preparing', scene }

  const unit = await content.scenarioUnits.get(sceneId, unitId)
  if (!unit) return { status: 'not-found', scene }
  if (unit.simulation.rounds.length === 0) return { status: 'preparing', scene }

  const [activeAttempt, latestCompletedAttempt, attempts, involvedWords, categoryName] =
    await Promise.all([
      user.simulationAttempts.getActive(sceneId, unitId),
      user.simulationAttempts.getLatestCompleted(sceneId, unitId),
      user.simulationAttempts.listByUnit(sceneId, unitId),
      content.words.getByIds(collectInvolvedWordIds(unit)),
      content.scenarios.getCategoryName(scene.categoryId),
    ])
  const completedAttemptCount = attempts.filter((item) => item.status === 'completed').length

  return {
    status: 'ready',
    data: {
      scene,
      categoryName,
      unit,
      unitIndex: Math.max(0, scene.unitIds.indexOf(unit.id)),
      unitTotal: scene.unitIds.length,
      nextUnitId: getNextSimulationUnitId(scene, unit.id),
      involvedWords,
      activeAttempt: activeAttempt ?? null,
      latestCompletedAttempt: latestCompletedAttempt ?? null,
      completedAttemptCount,
    },
  }
}

/** 开始全新一轮模拟：清空未完成的草稿，已完成的历史成绩保留 */
export async function startSimulation(
  sceneId: string,
  unitId: string,
  now: Date = new Date(),
): Promise<SimulationAttempt> {
  const { content, user } = getDataAccess()
  const unit = await content.scenarioUnits.get(sceneId, unitId)
  if (!unit) throw new Error('情景模拟内容不存在')
  if (unit.simulation.rounds.length === 0) throw new Error('这个单元暂时没有情景模拟内容')
  return user.simulationAttempts.startDraft(createSimulationAttempt(unit, now))
}

export interface SubmitSimulationRoundInput {
  sceneId: string
  unitId: string
  attemptId: number
  roundId: string
  answer: string
  /** 页面可见期间累计的本次模拟用时（秒） */
  activeDurationSeconds: number
  now?: Date
}

/** 提交一轮模拟作答：判分、更新统计并持久化；完成时同一事务累加每日模拟统计 */
export async function submitSimulationRound(
  input: SubmitSimulationRoundInput,
): Promise<SimulationAnswerOutcome> {
  const { sceneId, unitId, attemptId, roundId, answer, activeDurationSeconds } = input
  const now = input.now ?? new Date()
  const { content, user } = getDataAccess()
  const unit = await content.scenarioUnits.get(sceneId, unitId)
  if (!unit) throw new Error('情景模拟内容不存在')

  const attempt = await user.simulationAttempts.getById(attemptId)
  if (!attempt || attempt.sceneId !== sceneId || attempt.unitId !== unitId) {
    throw new Error('模拟记录不存在，请重新开始')
  }

  const outcome = applySimulationAnswerToAttempt(attempt, unit, roundId, answer, {
    now,
    durationSeconds: activeDurationSeconds,
  })
  if (!outcome) {
    if (attempt.answers.some((item) => item.roundId === roundId)) {
      throw new Error('这道题已经提交过了')
    }
    throw new Error('这道题暂时无法提交，请稍后再试')
  }

  await user.simulationAttempts.save(
    outcome.attempt,
    outcome.completed
      ? {
          simulationSummary: {
            dateKey: toLocalDateKey(now),
            correct: outcome.attempt.correctCount,
            total: outcome.attempt.totalQuestions,
          },
        }
      : {},
  )
  return outcome
}

/** 页面切到后台或离开时保存进行中草稿的累计用时 */
export async function persistSimulationDuration(
  attemptId: number,
  durationSeconds: number,
  now: Date = new Date(),
): Promise<void> {
  await getDataAccess().user.simulationAttempts.updateActiveDuration(
    attemptId,
    durationSeconds,
    now,
  )
}
