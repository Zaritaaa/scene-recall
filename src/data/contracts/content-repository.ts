import type {
  Exercise,
  Phrase,
  ScenarioWord,
  Scene,
  SceneCategory,
  SceneCategoryId,
  SceneUnit,
  Sentence,
  Word,
  Wordbook,
  WordbookWord,
} from '@/types/content'

/**
 * 基础内容数据访问接口（只读）。
 * 第一版由本地静态内容适配器实现；未来接入 Supabase 时由云端适配器实现同一接口。
 * 所有方法返回 Promise，页面与服务层不感知底层数据来自静态文件还是云端。
 */
export interface ContentRepository {
  words: {
    /** 全部基础单词（Words） */
    list(): Promise<Word[]>
    getById(id: string): Promise<Word | undefined>
    /** 按传入顺序返回存在的单词，忽略不存在的 id */
    getByIds(ids: readonly string[]): Promise<Word[]>
  }
  wordbooks: {
    list(): Promise<Wordbook[]>
    getById(id: string): Promise<Wordbook | undefined>
  }
  /** 词书与单词的关联（WordbookWords） */
  wordbookWords: {
    list(): Promise<WordbookWord[]>
    listByWordbook(wordbookId: string): Promise<WordbookWord[]>
    listByWord(wordId: string): Promise<WordbookWord[]>
  }
  /** 场景（Scenarios） */
  scenarios: {
    list(): Promise<Scene[]>
    listAvailable(): Promise<Scene[]>
    /** 按传入顺序返回存在的场景 */
    getByIds(ids: readonly string[]): Promise<Scene[]>
    getById(id: string): Promise<Scene | undefined>
    listCategories(): Promise<SceneCategory[]>
    getCategoryName(categoryId: SceneCategoryId): Promise<string>
  }
  /** 场景学习单元（ScenarioUnits） */
  scenarioUnits: {
    listByScene(sceneId: string): Promise<SceneUnit[]>
    get(sceneId: string, unitId: string): Promise<SceneUnit | undefined>
  }
  /** 场景与单词的关联（ScenarioWords），同一个单词可关联多个场景 */
  scenarioWords: {
    list(): Promise<ScenarioWord[]>
    listByScene(sceneId: string): Promise<ScenarioWord[]>
    listByWord(wordId: string): Promise<ScenarioWord[]>
  }
  /** 短语（Phrases），由场景单元派生 */
  phrases: {
    list(): Promise<Phrase[]>
    listByScene(sceneId: string): Promise<Phrase[]>
    listByUnit(sceneId: string, unitId: string): Promise<Phrase[]>
  }
  /** 完整句子（Sentences），由场景单元派生 */
  sentences: {
    list(): Promise<Sentence[]>
    listByScene(sceneId: string): Promise<Sentence[]>
    listByUnit(sceneId: string, unitId: string): Promise<Sentence[]>
  }
  /** 模拟题（Exercises），由场景单元的模拟回合派生，id 全局唯一 */
  exercises: {
    list(): Promise<Exercise[]>
    listByScene(sceneId: string): Promise<Exercise[]>
    listByUnit(sceneId: string, unitId: string): Promise<Exercise[]>
  }
}
