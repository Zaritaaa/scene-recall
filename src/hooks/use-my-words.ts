import { useCallback, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { loadMyWords } from '@/services/vocabulary'
import type { MyWordItem } from '@/types/vocabulary'

type MyWordsQueryResult = { ok: true; data: MyWordItem[] } | { ok: false; message: string }

export function useMyWords() {
  const [retryToken, setRetryToken] = useState(0)
  const result = useLiveQuery<MyWordsQueryResult>(async () => {
    try {
      const data = await loadMyWords()
      return { ok: true as const, data }
    } catch (error) {
      console.error('[my-words] 加载我的单词本失败', error)
      return { ok: false as const, message: '我的单词本加载失败，请稍后重试。' }
    }
  }, [retryToken])
  const reload = useCallback(() => setRetryToken((token) => token + 1), [])

  if (result === undefined) {
    return { items: null, isLoading: true, error: null, reload }
  }
  if (!result.ok) {
    return { items: null, isLoading: false, error: result.message, reload }
  }
  return { items: result.data, isLoading: false, error: null, reload }
}
