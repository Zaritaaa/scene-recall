import { useCallback, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { loadWordbookOverviewData } from '@/services/vocabulary'
import type { WordbookOverviewData } from '@/types/vocabulary'

type WordbooksQueryResult =
  { ok: true; data: WordbookOverviewData } | { ok: false; message: string }

export function useWordbooks() {
  const [retryToken, setRetryToken] = useState(0)
  const result = useLiveQuery<WordbooksQueryResult>(async () => {
    try {
      const data = await loadWordbookOverviewData()
      return { ok: true as const, data }
    } catch (error) {
      console.error('[wordbooks] 加载词书数据失败', error)
      return { ok: false as const, message: '词书数据加载失败，请稍后重试。' }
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
