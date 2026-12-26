import { useCallback, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { loadHomeSummary } from '@/services/home'
import type { HomeSummary } from '@/types/home'

type HomeSummaryResult = { ok: true; data: HomeSummary } | { ok: false; message: string }

export function useHomeSummary() {
  const [retryToken, setRetryToken] = useState(0)
  const result = useLiveQuery<HomeSummaryResult>(async () => {
    try {
      const data = await loadHomeSummary()
      return { ok: true as const, data }
    } catch (error) {
      console.error('[home] 加载首页数据失败', error)
      return { ok: false as const, message: '首页数据加载失败，请稍后重试。' }
    }
  }, [retryToken])
  const reload = useCallback(() => setRetryToken((token) => token + 1), [])

  if (result === undefined) {
    return { summary: null, isLoading: true, error: null, reload }
  }
  if (!result.ok) {
    return { summary: null, isLoading: false, error: result.message, reload }
  }
  return { summary: result.data, isLoading: false, error: null, reload }
}
