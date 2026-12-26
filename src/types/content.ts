/**
 * 基础内容数据类型（只读静态内容）：单词 / 词书 / 场景 / 场景单元 / 短语 / 句子 / 模拟题。
 * 其中词书-单词、场景-单词的关联与短语/句子/模拟题由静态内容派生，见文件末尾。
 * 用户学习记录等可写数据见 progress.ts。
 */

export type WordId = string
export type WordbookId = string
export type SceneId = string
export type UnitId = string

export const SCENE_CATEGORY_IDS = [
  'life-services',
  'travel',
  'business',
  'social',
  'academic',
] as const

export type SceneCategoryId = (typeof SCENE_CATEGORY_IDS)[number]

export interface SceneCategory {
  id: SceneCategoryId
  name: string
  description?: string
}

export interface WordMeaning {
  partOfSpeech: string
  definition: string
  englishDefinition?: string
}

export interface WordExample {
  en: string
  zh: string
  sceneId?: SceneId
}

export interface Word {
  /** 全局唯一 id：小写单词或 kebab-case（如 "recommend"、"oat-milk"） */
  id: WordId
  text: string
  phonetic: string
  meanings: WordMeaning[]
  /** 至少 2 条自编例句，可标注所属场景 */
  examples: WordExample[]
  /** 常用搭配，至少 2 个 */
  collocations: string[]
  /** 相关图片：复用场景插画或主题插画 */
  imageUrl: string
  /** 关联场景（可多个）；没有自然关联时为空数组 */
  sceneIds: SceneId[]
  /** 预录音频地址；为空时使用浏览器语音合成 */
  audioUrl?: string
  /** 词书标签，如 cet4 / cet6 / ielts */
  tags?: string[]
}

export interface Wordbook {
  id: WordbookId
  name: string
  description: string
  /** 有序数组：保留原始词书的词汇顺序与完整映射 */
  wordIds: WordId[]
}

export type SceneStatus = 'available' | 'coming_soon'

export interface Scene {
  id: SceneId
  categoryId: SceneCategoryId
  name: string
  nameZh: string
  description: string
  coverImage?: string
  themeColor?: string
  /** 推荐学习路径中的顺序（从 1 开始） */
  order: number
  status: SceneStatus
  unitIds: UnitId[]
}

export interface UnitRole {
  name: string
  identity: string
}

export interface UnitIntro {
  title: string
  image?: string
  roles: UnitRole[]
  background: string
  objective: string
}

export interface UnitWord {
  wordId: WordId
  /** 该单词在本场景中的含义 */
  sense: string
  example: WordExample
}

export interface UnitPhrase {
  en: string
  zh: string
  usage: string
  exampleEn?: string
  exampleZh?: string
}

export interface UnitSentence {
  en: string
  zh: string
  context: string
}

export interface SimulationTurn {
  speaker: string
  text: string
  zh?: string
  audioUrl?: string
}

export type SimulationQuestionKind = 'choice' | 'fill'

export interface SimulationQuestion {
  kind: SimulationQuestionKind
  prompt: string
  /** 仅选择题使用 */
  options?: string[]
  /** 选择题：正确选项原文；填空题：标准答案 */
  answer: string
  /** 填空题可接受的其它写法（判分会先归一化大小写与标点） */
  acceptedAnswers?: string[]
  explanation?: string
}

export interface SimulationRound {
  id: string
  /** 先听音频再显示文本（听力融入） */
  listenFirst?: boolean
  turns: SimulationTurn[]
  question: SimulationQuestion
  /** 本题考察的单词，用于联动词汇掌握度 */
  relatedWordIds?: WordId[]
}

export interface SimulationScript {
  title: string
  rounds: SimulationRound[]
}

export interface SceneUnit {
  id: UnitId
  sceneId: SceneId
  order: number
  title: string
  titleZh?: string
  intro: UnitIntro
  words: UnitWord[]
  phrases: UnitPhrase[]
  sentences: UnitSentence[]
  simulation: SimulationScript
}

/** 词书与单词的关联：order 从 1 开始，与词书的 wordIds 顺序一致 */
export interface WordbookWord {
  wordbookId: WordbookId
  wordId: WordId
  order: number
}

/** 场景与单词的关联：同一个单词可同时关联多个场景 */
export interface ScenarioWord {
  sceneId: SceneId
  wordId: WordId
}

/** 短语：由场景单元的 phrases 派生，id 稳定唯一 */
export interface Phrase extends UnitPhrase {
  id: string
  sceneId: SceneId
  unitId: UnitId
  /** 在单元内的顺序，从 1 开始 */
  order: number
}

/** 完整句子：由场景单元的 sentences 派生，id 稳定唯一 */
export interface Sentence extends UnitSentence {
  id: string
  sceneId: SceneId
  unitId: UnitId
  /** 在单元内的顺序，从 1 开始 */
  order: number
}

/** 模拟题：由场景单元的 simulation.rounds 派生，id 为全局唯一的回合 id */
export interface Exercise extends SimulationRound {
  sceneId: SceneId
  unitId: UnitId
  /** 在单元内的顺序，从 1 开始 */
  order: number
}
