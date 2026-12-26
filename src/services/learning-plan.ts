import { getDataAccess } from '@/data'
import { createDefaultProfile, type OnboardingInput } from '@/data/contracts'
import type { Wordbook } from '@/types/content'
import { LEARNING_GOALS, type LearningGoal, type UserProfile } from '@/types/progress'

export type DailyGoalKind = 'newWords' | 'minutes'

export const DAILY_GOAL_LIMITS = {
  newWords: { min: 1, max: 100 },
  minutes: { min: 5, max: 120 },
} as const

const DAILY_GOAL_LABELS: Record<DailyGoalKind, string> = {
  newWords: '每日新词',
  minutes: '每日学习时长',
}

export type DailyGoalValidationResult = { ok: true; value: number } | { ok: false; message: string }

export function validateDailyGoalInput(
  raw: string,
  kind: DailyGoalKind,
): DailyGoalValidationResult {
  const { min, max } = DAILY_GOAL_LIMITS[kind]
  const message = `${DAILY_GOAL_LABELS[kind]}请输入 ${min}–${max} 之间的整数`
  const trimmed = raw.trim()
  if (!/^\d+$/.test(trimmed)) {
    return { ok: false, message }
  }
  const value = Number(trimmed)
  if (value < min || value > max) {
    return { ok: false, message }
  }
  return { ok: true, value }
}

const EXAM_GOAL_WORDBOOK_IDS: Partial<Record<LearningGoal, string>> = {
  cet4: 'cet4',
  cet6: 'cet6',
  ielts: 'ielts',
}

/** 去重、过滤无效值并按固定顺序排序，保证多选后的展示与推荐稳定 */
export function normalizeLearningGoals(
  goals: readonly LearningGoal[] | null | undefined,
): LearningGoal[] {
  const selected = new Set(goals ?? [])
  return LEARNING_GOALS.filter((goal) => selected.has(goal))
}

export function toggleLearningGoal(
  goals: readonly LearningGoal[],
  goal: LearningGoal,
): LearningGoal[] {
  const next = goals.includes(goal) ? goals.filter((item) => item !== goal) : [...goals, goal]
  return normalizeLearningGoals(next)
}

/**
 * 多选学习方向时的词书推荐：按固定顺序（CET-4 → CET-6 → IELTS）
 * 找到第一个有对应词书的考试方向；没有考试方向时不绑定。
 */
export function getRecommendedWordbookId(
  goals: readonly LearningGoal[] | null | undefined,
  availableWordbookIds: readonly string[],
): string | null {
  for (const goal of normalizeLearningGoals(goals)) {
    const wordbookId = EXAM_GOAL_WORDBOOK_IDS[goal]
    if (wordbookId && availableWordbookIds.includes(wordbookId)) return wordbookId
  }
  return null
}

/** 引导页数据：尚未建立档案时返回默认档案（只读，不写库） */
export async function loadOnboardingData(): Promise<{
  profile: UserProfile
  wordbooks: Wordbook[]
}> {
  const { content, user } = getDataAccess()
  const [storedProfile, wordbooks] = await Promise.all([
    user.profile.get(),
    content.wordbooks.list(),
  ])
  return { profile: storedProfile ?? createDefaultProfile(), wordbooks }
}

export async function completeOnboarding(input: OnboardingInput): Promise<UserProfile> {
  return getDataAccess().user.profile.completeOnboarding(input)
}

export async function saveActiveWordbook(wordbookId: string): Promise<UserProfile> {
  const { content, user } = getDataAccess()
  const wordbook = await content.wordbooks.getById(wordbookId)
  if (!wordbook) {
    throw new Error(`词书不存在：${wordbookId}`)
  }
  return user.profile.savePatch({ activeWordbookId: wordbookId })
}

export async function saveDailyGoals(
  dailyNewWordGoal: number,
  dailyMinutesGoal: number,
): Promise<UserProfile> {
  return getDataAccess().user.profile.savePatch({ dailyNewWordGoal, dailyMinutesGoal })
}
