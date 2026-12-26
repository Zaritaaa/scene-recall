import { getDataAccess } from '@/data'
import { createDefaultProfile } from '@/data/contracts'
import { normalizeLearningGoals } from '@/services/learning-plan'
import {
  calculateDailyGoalProgress,
  calculateWordbookProgress,
  toLocalDateKey,
} from '@/services/stats'
import type { HomeScene, HomeSummary, HomeWordbook } from '@/types/home'
import { ENGLISH_LEVEL_LABELS, LEARNING_GOAL_LABELS, type DailyStats } from '@/types/progress'

const RECOMMENDED_SCENE_LIMIT = 3

export async function loadHomeSummary(now: Date = new Date()): Promise<HomeSummary> {
  const { content, user } = getDataAccess()
  const todayKey = toLocalDateKey(now)
  const [storedProfile, storedStats, dueWordCount, hasRecords] = await Promise.all([
    user.profile.get(),
    user.dailyStats.get(todayKey),
    user.userWords.countDue(now),
    user.hasLearningRecords(),
  ])

  const profile = storedProfile ?? createDefaultProfile(now)
  const stats: DailyStats = storedStats ?? {
    date: todayKey,
    effectiveSeconds: 0,
    wordsLearned: 0,
    wordsReviewed: 0,
    unitsCompleted: 0,
    scenesCompleted: 0,
    simulationCorrect: 0,
    simulationTotal: 0,
  }

  let activeWordbook: HomeWordbook | null = null
  if (profile.activeWordbookId) {
    const wordbook = await content.wordbooks.getById(profile.activeWordbookId)
    if (wordbook) {
      const progressList = await user.userWords.listByIds(wordbook.wordIds)
      activeWordbook = {
        id: wordbook.id,
        name: wordbook.name,
        description: wordbook.description,
        ...calculateWordbookProgress(wordbook, progressList),
      }
    }
  }

  const learningGoals = normalizeLearningGoals(profile.learningGoals)
  const dailyProgress = calculateDailyGoalProgress(stats, profile)
  const availableScenes = await content.scenarios.listAvailable()
  const recommendedScenes: HomeScene[] = await Promise.all(
    availableScenes.slice(0, RECOMMENDED_SCENE_LIMIT).map(async (scene) => ({
      id: scene.id,
      name: scene.name,
      nameZh: scene.nameZh,
      description: scene.description,
      coverImage: scene.coverImage,
      themeColor: scene.themeColor,
      categoryName: await content.scenarios.getCategoryName(scene.categoryId),
    })),
  )

  return {
    onboardingCompleted: profile.onboardingCompleted,
    hasLearningRecords: hasRecords,
    learningGoalLabel:
      learningGoals.length > 0
        ? learningGoals.map((goal) => LEARNING_GOAL_LABELS[goal]).join('、')
        : null,
    englishLevelLabel: profile.englishLevel ? ENGLISH_LEVEL_LABELS[profile.englishLevel] : null,
    dailyNewWordGoal: profile.dailyNewWordGoal,
    dailyMinutesGoal: profile.dailyMinutesGoal,
    today: {
      date: todayKey,
      wordsLearned: stats.wordsLearned,
      wordsReviewed: stats.wordsReviewed,
      effectiveSeconds: stats.effectiveSeconds,
      newWordsPercent: dailyProgress.newWordsPercent,
      minutesPercent: dailyProgress.minutesPercent,
    },
    dueWordCount,
    activeWordbook,
    recommendedScenes,
  }
}
