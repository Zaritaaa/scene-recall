import {
  contentRegistry,
  findScene,
  findUnit,
  findWord,
  findWordbook,
  SCENE_CATEGORIES,
} from '@/data/content/registry'
import type {
  Scene,
  SceneCategory,
  SceneCategoryId,
  SceneUnit,
  Word,
  Wordbook,
} from '@/types/content'

export function listWordbooks(): Wordbook[] {
  return [...contentRegistry.wordbooks]
}

export function getWordbookById(id: string): Wordbook | undefined {
  return findWordbook(id)
}

export function getWordById(id: string): Word | undefined {
  return findWord(id)
}

/** 按词书顺序取出单词，忽略不存在的 id（构建前已由校验脚本保证引用有效） */
export function getWordsByIds(ids: readonly string[]): Word[] {
  return ids.map((id) => findWord(id)).filter((word): word is Word => word !== undefined)
}

export function getAllWords(): Word[] {
  return [...contentRegistry.words]
}

export function getScenesByIds(ids: readonly string[]): Scene[] {
  const uniqueIds = [...new Set(ids)]
  return uniqueIds.map((id) => findScene(id)).filter((scene): scene is Scene => scene !== undefined)
}

export function listScenes(): Scene[] {
  return [...contentRegistry.scenes].sort((a, b) => a.order - b.order)
}

export function getSceneById(id: string): Scene | undefined {
  return findScene(id)
}

/** 当前已开放（可进入）的场景，按排序号升序 */
export function listAvailableScenes(): Scene[] {
  return contentRegistry.scenes
    .filter((scene) => scene.status === 'available')
    .sort((a, b) => a.order - b.order)
}

export function listSceneCategories(): SceneCategory[] {
  return [...SCENE_CATEGORIES]
}

export function getSceneCategoryName(categoryId: SceneCategoryId): string {
  return SCENE_CATEGORIES.find((category) => category.id === categoryId)?.name ?? '场景'
}

/** 按场景声明的单元顺序返回单元内容 */
export function getSceneUnits(sceneId: string): SceneUnit[] {
  const scene = findScene(sceneId)
  if (!scene) return []
  return scene.unitIds
    .map((unitId) => findUnit(unitId))
    .filter((unit): unit is SceneUnit => unit !== undefined && unit.sceneId === sceneId)
}

/** 读取某场景下的指定单元；不属于该场景时返回 undefined */
export function getSceneUnit(sceneId: string, unitId: string): SceneUnit | undefined {
  const scene = findScene(sceneId)
  if (!scene || !scene.unitIds.includes(unitId)) return undefined
  const unit = findUnit(unitId)
  if (!unit || unit.sceneId !== sceneId) return undefined
  return unit
}
