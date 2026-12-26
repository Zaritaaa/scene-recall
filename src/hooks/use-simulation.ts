import { useCallback, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { loadSimulationState } from '@/services/simulation'
import type { SimulationPageState } from '@/types/simulation'

type SimulationQueryResult =
  { ok: true; data: SimulationPageState } | { ok: false; message: string }

export function useSimulation(sceneId: string, unitId: string) {
  const [retryToken, setRetryToken] = useState(0)
  const result = useLiveQuery<SimulationQueryResult>(async () => {
    try {
      const data = await loadSimulationState(sceneId, unitId)
      return { ok: true as const, data }
    } catch (error) {
      console.error('[simulation] 加载情景模拟失败', error)
      return { ok: false as const, message: '情景模拟数据加载失败，请稍后重试。' }
    }
  }, [sceneId, unitId, retryToken])
  const reload = useCallback(() => setRetryToken((token) => token + 1), [])

  if (result === undefined) {
    return { state: null, isLoading: true, error: null, reload }
  }
  if (!result.ok) {
    return { state: null, isLoading: false, error: result.message, reload }
  }
  return { state: result.data, isLoading: false, error: null, reload }
}
