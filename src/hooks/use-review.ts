import { useCallback, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { loadReviewOverview } from '@/services/review'
import type { ReviewOverview } from '@/types/review'

type ReviewQueryResult = { ok: true; data: ReviewOverview } | { ok: false; message: string }

export function useReview() {
  const [retryToken, setRetryToken] = useState(0)
  const result = useLiveQuery<ReviewQueryResult>(async () => {
    try {
      const data = await loadReviewOverview()
      return { ok: true as const, data }
    } catch (error) {
      console.error('[review] 加载复习数据失败', error)
      return { ok: false as const, message: '复习数据加载失败，请稍后重试。' }
    }
  }, [retryToken])
  const reload = useCallback(() => setRetryToken((token) => token + 1), [])

  if (result === undefined) {
    return { overview: null, isLoading: true, error: null, reload }
  }
  if (!result.ok) {
    return { overview: null, isLoading: false, error: result.message, reload }
  }
  return { overview: result.data, isLoading: false, error: null, reload }
}
