/**
 * 场景地图与场景学习的派生类型：由静态内容 + 用户进度计算得到，不直接落库。
 */

import type {
  Scene,
  SceneCategory,
  SceneCategoryId,
  SceneUnit,
  SimulationQuestion,
  WordExample,
  WordMeaning,
} from './content'
import type {
  SimulationAnswerRecord,
  UnitProgress,
  UserWordProgress,
  WordDisplayStatus,
} from './progress'

export type SceneMapStatus =
  'completed' | 'in_progress' | 'not_started' | 'preparing' | 'coming_soon'

export interface SceneMapNode {
  scene: Scene
  categoryId: SceneCategoryId
  categoryName: string
  status: SceneMapStatus
  isRecommended: boolean
  totalUnits: number
  completedUnits: number
  inProgressUnits: number
  progressPercent: number
  wordCount: number
  isEnterable: boolean
}

export interface SceneMapRegion {
  category: SceneCategory
  nodes: SceneMapNode[]
  availableCount: number
  completedCount: number
}

export interface SceneMapSummary {
  totalScenes: number
  availableScenes: number
  completedScenes: number
  inProgressScenes: number
  totalUnits: number
  completedUnits: number
}

export interface SceneMapData {
  regions: SceneMapRegion[]
  recommendedSceneId: string | null
  recommendedPath: SceneMapNode[]
  summary: SceneMapSummary
}

export type SceneUnitLearningViewStatus = 'not_started' | 'in_progress' | 'completed'

export interface SceneUnitItem {
  unit: SceneUnit
  progress: UnitProgress | null
  status: SceneUnitLearningViewStatus
  completedSteps: number[]
  currentStep: number
  bestSimulationScore: number | null
  lastSimulationScore: number | null
  attempts: number
  isRecommended: boolean
}

export interface SceneDetailData {
  scene: Scene
  categoryName: string
  wordCount: number
  units: SceneUnitItem[]
  totalUnits: number
  completedUnits: number
  inProgressUnits: number
  progressPercent: number
  isCompleted: boolean
  recommendedUnitId: string | null
}

export interface UnitWordView {
  wordId: string
  text: string
  phonetic: string
  meanings: WordMeaning[]
  collocations: string[]
  imageUrl: string
  sense: string
  example: WordExample
  progress: UserWordProgress | null
  displayStatus: WordDisplayStatus
  isFavorite: boolean
}

export interface UnitSummary {
  masteredWords: UnitWordView[]
  dueWords: UnitWordView[]
  learningWords: UnitWordView[]
  newWords: UnitWordView[]
  phraseCount: number
  sentenceCount: number
  simulationCorrect: number
  simulationTotal: number
  simulationPercent: number | null
  sceneCompletedUnits: number
  sceneTotalUnits: number
  sceneProgressPercent: number
  sceneCompleted: boolean
}

export interface UnitLearningData {
  scene: Scene
  categoryName: string
  unit: SceneUnit
  unitIndex: number
  unitTotal: number
  prevUnitId: string | null
  nextUnitId: string | null
  words: UnitWordView[]
  progress: UnitProgress
  completedSteps: number[]
  simulationAnswers: SimulationAnswerRecord[]
  simulationCorrectCount: number
  simulationTotal: number
  summary: UnitSummary
}

export type UnitLearningState =
  { status: 'not-found' } | { status: 'ready'; data: UnitLearningData }

export interface SimulationStepResult {
  progress: UnitProgress
  roundId: string
  isCorrect: boolean
  attemptCompleted: boolean
  correctCount: number
  totalRounds: number
  percent: number | null
}

export type UnitStep = 1 | 2 | 3 | 4 | 5 | 6

export interface UnitStepMeta {
  step: UnitStep
  name: string
  shortName: string
  description: string
}

export interface SimulationRoundView {
  round: SceneUnit['simulation']['rounds'][number]
  index: number
  total: number
  answer: SimulationAnswerRecord | null
  question: SimulationQuestion
}
