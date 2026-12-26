import { useCallback, useEffect, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { ensureUnitStarted, loadUnitLearningState } from '@/services/scenario'
import type { UnitLearningState } from '@/types/scenario'

type UnitLearningQueryResult =
  { ok: true; data: UnitLearningState } | { ok: false; message: string }

export function useUnitLearning(sceneId: string, unitId: string) {
  const [retryToken, setRetryToken] = useState(0)
  const result = useLiveQuery<UnitLearningQueryResult>(async () => {
    try {
      const data = await loadUnitLearningState(sceneId, unitId)
      return { ok: true as const, data }
    } catch (error) {
      console.error('[learning] 加载单元学习数据失败', error)
      return { ok: false as const, message: '单元学习数据加载失败，请稍后重试。' }
    }
  }, [sceneId, unitId, retryToken])
  const reload = useCallback(() => setRetryToken((token) => token + 1), [])
  const isReady = result?.ok === true && result.data.status === 'ready'
  const readyStatus = isReady ? 'ready' : null

  // 首次进入单元时创建 in_progress 进度（幂等，不重复计数）；刷新页面后继续沿用已有记录
  useEffect(() => {
    if (readyStatus !== 'ready') return
    ensureUnitStarted(sceneId, unitId).catch((error) => {
      console.error('[learning] 初始化单元进度失败', error)
    })
  }, [sceneId, unitId, readyStatus])

  if (result === undefined) {
    return { state: null, isLoading: true, error: null, reload }
  }
  if (!result.ok) {
    return { state: null, isLoading: false, error: result.message, reload }
  }
  return { state: result.data, isLoading: false, error: null, reload }
}
