import type { Scene, SceneUnit, Word, Wordbook } from '@/types/content'
import { SCENE_CATEGORIES } from './categories'
import { CONTENT_VERSION } from './manifest'
import { sceneUnits, scenes } from './scenes'
import { wordbooks } from './wordbooks'
import { words } from './words'

export { CONTENT_VERSION, SCENE_CATEGORIES }

/** 全部静态内容的总入口（只读） */
export const contentRegistry = {
  wordbooks,
  words,
  scenes,
  sceneUnits,
} as const

const wordMap = new Map<string, Word>(words.map((word) => [word.id, word]))
const wordbookMap = new Map<string, Wordbook>(wordbooks.map((book) => [book.id, book]))
const sceneMap = new Map<string, Scene>(scenes.map((scene) => [scene.id, scene]))
const unitMap = new Map<string, SceneUnit>(sceneUnits.map((unit) => [unit.id, unit]))

export function findWord(id: string): Word | undefined {
  return wordMap.get(id)
}

export function findWordbook(id: string): Wordbook | undefined {
  return wordbookMap.get(id)
}

export function findScene(id: string): Scene | undefined {
  return sceneMap.get(id)
}

export function findUnit(id: string): SceneUnit | undefined {
  return unitMap.get(id)
}
