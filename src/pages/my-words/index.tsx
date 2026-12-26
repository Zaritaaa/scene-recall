import { useState } from 'react'
import { ArrowRight, GraduationCap, Search, X } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { EmptyState } from '@/components/common/empty-state'
import { PageLoading } from '@/components/common/loading'
import { PageHeader } from '@/components/layout/page-header'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { MyWordCard } from '@/features/vocabulary/components/my-word-card'
import { useMyWords } from '@/hooks/use-my-words'
import { toast } from '@/lib/toast'
import { cn } from '@/lib/utils'
import { filterMyWordItems, setWordFavorite } from '@/services/vocabulary'
import type { MyWordsFilter } from '@/types/vocabulary'

const FILTER_OPTIONS: readonly { value: MyWordsFilter; label: string }[] = [
  { value: 'all', label: '全部' },
  { value: 'due', label: '待复习' },
  { value: 'mastered', label: '已掌握' },
]

function parseFilter(value: string | null): MyWordsFilter {
  return value === 'due' || value === 'mastered' ? value : 'all'
}

export function MyWordsPage() {
  const { items, isLoading, error, reload } = useMyWords()
  const [searchParams, setSearchParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const [removingId, setRemovingId] = useState<string | null>(null)

  const filter = parseFilter(searchParams.get('filter'))
  const trimmedQuery = query.trim()

  function setFilter(nextFilter: MyWordsFilter) {
    setSearchParams(nextFilter === 'all' ? {} : { filter: nextFilter }, { replace: true })
  }

  async function handleUnfavorite(wordId: string, wordText: string) {
    if (removingId) return
    setRemovingId(wordId)
    try {
      await setWordFavorite(wordId, false)
      toast.success(`已从单词本移除「${wordText}」`, {
        description: '学习进度仍然保留，重新收藏后会回到这里。',
      })
    } catch (removeError) {
      console.error('[my-words] 取消收藏失败', removeError)
      toast.error('取消收藏失败', { description: '请稍后再试一次。' })
    } finally {
      setRemovingId(null)
    }
  }

  function resetNarrowing() {
    setQuery('')
    setFilter('all')
  }

  const header = (
    <PageHeader
      title="我的单词本"
      description="收藏过的单词都收在这里；同一个单词只保留一条核心记录，取消收藏也不会丢掉学习进度。"
      actions={
        <Button asChild>
          <Link to="/vocabulary/study">
            去学习单词
            <ArrowRight />
          </Link>
        </Button>
      }
    />
  )

  if (isLoading && !items) {
    return (
      <div className="flex flex-col gap-6">
        {header}
        <Card variant="dashed">
          <PageLoading label="正在整理你的单词本…" className="py-16" />
        </Card>
      </div>
    )
  }

  if (error || !items) {
    return (
      <div className="flex flex-col gap-6">
        {header}
        <Card variant="dashed">
          <EmptyState
            preset="error"
            description={error ?? undefined}
            action={
              <Button variant="outline" onClick={reload}>
                重新加载
              </Button>
            }
          />
        </Card>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col gap-6">
        {header}
        <Card variant="dashed">
          <EmptyState
            preset="no-favorites"
            description="学习时点击“收藏”，单词就会出现在这里，同一个单词只保留一条记录。"
            action={
              <Button asChild>
                <Link to="/vocabulary/study">
                  去学习单词
                  <ArrowRight />
                </Link>
              </Button>
            }
          />
        </Card>
      </div>
    )
  }

  const counts: Record<MyWordsFilter, number> = {
    all: items.length,
    due: filterMyWordItems(items, { filter: 'due', query: '' }).length,
    mastered: filterMyWordItems(items, { filter: 'mastered', query: '' }).length,
  }
  const visibleItems = filterMyWordItems(items, { filter, query })
  const hasNarrowing = trimmedQuery !== '' || filter !== 'all'

  return (
    <div className="flex flex-col gap-5">
      {header}

      <Card className="gap-4 py-4">
        <div className="flex flex-col gap-3 px-4 md:flex-row md:items-center md:justify-between md:px-5">
          <div className="relative w-full md:max-w-xs">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="搜索单词、中文释义或搭配"
              aria-label="搜索我的单词本"
              className="h-10 pr-9 pl-9"
            />
            {query !== '' && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="清空搜索"
                className="absolute top-1/2 right-2.5 flex size-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/30 focus-visible:outline-none"
              >
                <X className="size-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div role="group" aria-label="筛选单词" className="flex flex-wrap items-center gap-2">
            {FILTER_OPTIONS.map((option) => {
              const isActive = filter === option.value
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setFilter(option.value)}
                  aria-pressed={isActive}
                  className={cn(
                    'inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-small transition-colors focus-visible:ring-3 focus-visible:ring-ring/30 focus-visible:outline-none',
                    isActive
                      ? 'border-primary/40 bg-primary-soft font-medium text-primary-hover'
                      : 'border-border bg-card font-normal text-muted-foreground hover:bg-muted hover:text-foreground',
                  )}
                >
                  {option.label}
                  <span className="text-caption font-normal tabular-nums opacity-80">
                    {counts[option.value]}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
        <p className="border-t border-border px-4 pt-3 text-caption font-normal text-muted-foreground md:px-5">
          {visibleItems.length === items.length
            ? `共收藏 ${items.length} 个单词`
            : `当前筛选下显示 ${visibleItems.length} 个单词，共收藏 ${items.length} 个`}
        </p>
      </Card>

      {visibleItems.length === 0 ? (
        <Card variant="dashed">
          {trimmedQuery !== '' ? (
            <EmptyState
              icon={Search}
              title="没有找到匹配的单词"
              description={
                filter !== 'all'
                  ? '可以换个关键词，或清空搜索与筛选查看全部收藏。'
                  : '换个关键词试试，或清空搜索查看全部收藏。'
              }
              action={
                <Button variant="outline" onClick={resetNarrowing}>
                  {filter !== 'all' ? '清空搜索和筛选' : '清空搜索'}
                </Button>
              }
            />
          ) : filter === 'due' ? (
            <EmptyState
              preset="no-due"
              description="收藏的单词目前都不需要复习。新学的单词到复习时间后会出现在这里。"
              action={
                <Button asChild variant="outline">
                  <Link to="/vocabulary/study">继续学习单词</Link>
                </Button>
              }
            />
          ) : (
            <EmptyState
              icon={GraduationCap}
              title="还没有标记为已掌握的单词"
              description="在学习卡片中把单词标记为“基本掌握”或“已掌握”后，就会出现在这里。"
              action={
                <Button asChild variant="outline">
                  <Link to="/vocabulary/study">去标记掌握状态</Link>
                </Button>
              }
            />
          )}
        </Card>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {visibleItems.map((item) => (
            <MyWordCard
              key={item.word.id}
              item={item}
              isRemoving={removingId === item.word.id}
              removeDisabled={removingId !== null}
              onUnfavorite={handleUnfavorite}
            />
          ))}
        </div>
      )}

      {hasNarrowing && visibleItems.length > 0 && (
        <div className="flex justify-center">
          <Button variant="ghost" size="sm" onClick={resetNarrowing}>
            清空搜索和筛选
          </Button>
        </div>
      )}
    </div>
  )
}
