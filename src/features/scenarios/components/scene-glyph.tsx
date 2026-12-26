import { createElement } from 'react'
import { getSceneIcon } from '@/features/scenarios/scene-visuals'

interface SceneGlyphProps {
  sceneId: string
  className?: string
  'aria-hidden'?: boolean | 'true' | 'false'
}

/** 按场景 id 渲染对应图标；用 createElement 避免在渲染中动态生成组件变量 */
export function SceneGlyph({ sceneId, className, 'aria-hidden': ariaHidden }: SceneGlyphProps) {
  return createElement(getSceneIcon(sceneId), { className, 'aria-hidden': ariaHidden })
}
