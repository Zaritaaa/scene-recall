import { useCallback, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { loadActiveWordStudyState, type WordStudyState } from '@/services/vocabulary'

type WordStudyQueryResult = { ok: true; data: WordStudyState } | { ok: false; message: string }

export function useWordStudy(wordId: string | null) {
  const [retryToken, setRetryToken] = useState(0)
  const result = useLiveQuery<WordStudyQueryResult>(async () => {
    try {
      const data = await loadActiveWordStudyState(wordId)
      return { ok: true as const, data }
    } catch (error) {
      console.error('[study] 加载单词学习数据失败', error)
      return { ok: false as const, message: '单词学习数据加载失败，请稍后重试。' }
    }
  }, [wordId, retryToken])
  const reload = useCallback(() => setRetryToken((token) => token + 1), [])

  if (result === undefined) {
    return { state: null, isLoading: true, error: null, reload }
  }
  if (!result.ok) {
    return { state: null, isLoading: false, error: result.message, reload }
  }
  return { state: result.data, isLoading: false, error: null, reload }
}
