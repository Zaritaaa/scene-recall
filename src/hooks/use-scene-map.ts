import { useCallback, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { loadSceneMapData } from '@/services/scenario'
import type { SceneMapData } from '@/types/scenario'

type SceneMapQueryResult = { ok: true; data: SceneMapData } | { ok: false; message: string }

export function useSceneMap() {
  const [retryToken, setRetryToken] = useState(0)
  const result = useLiveQuery<SceneMapQueryResult>(async () => {
    try {
      const data = await loadSceneMapData()
      return { ok: true as const, data }
    } catch (error) {
      console.error('[scenarios] 加载场景地图失败', error)
      return { ok: false as const, message: '场景地图加载失败，请稍后重试。' }
    }
  }, [retryToken])
  const reload = useCallback(() => setRetryToken((token) => token + 1), [])

  if (result === undefined) {
    return { data: null, isLoading: true, error: null, reload }
  }
  if (!result.ok) {
    return { data: null, isLoading: false, error: result.message, reload }
  }
  return { data: result.data, isLoading: false, error: null, reload }
}
