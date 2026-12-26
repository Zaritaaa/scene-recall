import type { SceneId, Word, Wordbook } from './content'
import type { UserWordProgress, WordDisplayStatus, WordbookStats } from './progress'

/** 词书选择页的一本词书数据 */
export interface WordbookOverview extends WordbookStats {
  id: string
  name: string
  description: string
  isActive: boolean
}

/** 单词关联的场景（用于卡片和单词本中的场景入口） */
export interface RelatedScene {
  id: SceneId
  name: string
  nameZh: string
  coverImage?: string
  themeColor?: string
}

/** 单词学习页当前单词的完整视图数据 */
export interface StudyWordData {
  wordbook: Wordbook
  word: Word
  index: number
  total: number
  progress: UserWordProgress | null
  displayStatus: WordDisplayStatus
  isFavorite: boolean
  relatedScenes: RelatedScene[]
  prevWordId: string | null
  nextWordId: string | null
}

/** 我的单词本中的一条收藏记录（同一单词全局只有一条） */
export interface MyWordItem {
  word: Word
  progress: UserWordProgress
  displayStatus: WordDisplayStatus
  isDue: boolean
  relatedScenes: RelatedScene[]
}

export type MyWordsFilter = 'all' | 'due' | 'mastered'

export interface WordbookOverviewData {
  overviews: WordbookOverview[]
  activeWordbookId: string | null
}
