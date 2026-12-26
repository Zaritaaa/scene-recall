import type { Scene, SceneUnit, SimulationRound, Word } from './content'
import type { SimulationAttempt } from './progress'

/** 独立情景模拟页面的加载结果：区分内容不可用原因与可开始状态 */
export type SimulationPageState =
  | { status: 'not-found'; scene: Scene | null }
  | { status: 'coming-soon'; scene: Scene }
  | { status: 'preparing'; scene: Scene }
  | { status: 'ready'; data: SimulationPageData }

export interface SimulationPageData {
  scene: Scene
  categoryName: string
  unit: SceneUnit
  /** 从 0 开始的单元序号 */
  unitIndex: number
  unitTotal: number
  /** 同场景中下一个有内容的单元；最后一个单元为 null */
  nextUnitId: string | null
  involvedWords: Word[]
  activeAttempt: SimulationAttempt | null
  latestCompletedAttempt: SimulationAttempt | null
  completedAttemptCount: number
}

export interface SimulationAnswerOutcome {
  attempt: SimulationAttempt
  round: SimulationRound
  isCorrect: boolean
  completed: boolean
}

export interface SimulationFeedback {
  roundId: string
  answer: string
  isCorrect: boolean
  completed: boolean
}
