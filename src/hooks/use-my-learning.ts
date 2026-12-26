import { useCallback, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { loadMyLearningData } from '@/services/my-learning'
import type { MyLearningData } from '@/types/learning'

type MyLearningResult = { ok: true; data: MyLearningData } | { ok: false; message: string }

export function useMyLearning() {
  const [retryToken, setRetryToken] = useState(0)
  const result = useLiveQuery<MyLearningResult>(async () => {
    try {
      const data = await loadMyLearningData()
      return { ok: true as const, data }
    } catch (error) {
      console.error('[my-learning] 加载学习数据失败', error)
      return { ok: false as const, message: '学习数据加载失败，请稍后重试。' }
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
