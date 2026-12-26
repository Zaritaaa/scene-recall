import { useCallback, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { loadSceneDetailData } from '@/services/scenario'
import type { SceneDetailData } from '@/types/scenario'

type SceneDetailQueryResult =
  { ok: true; data: SceneDetailData | null } | { ok: false; message: string }

export function useSceneDetail(sceneId: string) {
  const [retryToken, setRetryToken] = useState(0)
  const result = useLiveQuery<SceneDetailQueryResult>(async () => {
    try {
      const data = await loadSceneDetailData(sceneId)
      return { ok: true as const, data }
    } catch (error) {
      console.error('[scenarios] 加载场景详情失败', error)
      return { ok: false as const, message: '场景详情加载失败，请稍后重试。' }
    }
  }, [sceneId, retryToken])
  const reload = useCallback(() => setRetryToken((token) => token + 1), [])

  if (result === undefined) {
    return { data: null, isLoading: true, error: null, reload }
  }
  if (!result.ok) {
    return { data: null, isLoading: false, error: result.message, reload }
  }
  return { data: result.data, isLoading: false, error: null, reload }
}
