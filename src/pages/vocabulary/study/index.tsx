import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Bookmark, BookOpen, LibraryBig, Lightbulb } from 'lucide-react'
import { Link, useSearchParams } from 'react-router'
import { EmptyState } from '@/components/common/empty-state'
import { PageLoading } from '@/components/common/loading'
import { PageHeader } from '@/components/layout/page-header'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { StudyWordCard } from '@/features/vocabulary/components/study-word-card'
import { useStudyTimeTracker } from '@/hooks/use-study-time-tracker'
import { useWordStudy } from '@/hooks/use-word-study'
import { toast } from '@/lib/toast'
import { setWordFavorite, setWordPhase, WORD_PHASE_LABELS } from '@/services/vocabulary'
import type { WordPhase } from '@/types/progress'

export function VocabularyStudyPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const requestedWordId = searchParams.get('word')
  const { state, isLoading, error, reload } = useWordStudy(requestedWordId)
  useStudyTimeTracker({ type: 'vocabulary', enabled: state?.status === 'ready' })
  const [pendingAction, setPendingAction] = useState<'favorite' | 'phase' | null>(null)
  const pendingNavigationRef = useRef<string | null>(null)

  // URL 未指定单词（或指定单词不属于当前词书）时固定到正在展示的单词，避免收藏/标记后重新定位到下一个未学词；
  // 点击上一个/下一个期间跳过同步，防止旧状态把 URL 改回旧单词。
  useEffect(() => {
    if (state?.status !== 'ready') return
    const currentWordId = state.data.word.id
    if (requestedWordId === currentWordId) {
      pendingNavigationRef.current = null
      return
    }
    if (pendingNavigationRef.current) return
    setSearchParams({ word: currentWordId }, { replace: true })
  }, [state, requestedWordId, setSearchParams])

  function goToWord(wordId: string | null) {
    if (!wordId || pendingAction) return
    pendingNavigationRef.current = wordId
    setSearchParams({ word: wordId }, { replace: true })
  }

  async function handleToggleFavorite() {
    if (state?.status !== 'ready' || pendingAction) return
    const { word, progress, isFavorite } = state.data
    const nextFavorite = !isFavorite
    setPendingAction('favorite')
    try {
      await setWordFavorite(word.id, nextFavorite)
      if (nextFavorite) {
        toast.success(`已收藏「${word.text}」`, {
          description: progress ? '已加入我的单词本。' : '已加入我的单词本，并计入今日学习。',
        })
      } else {
        toast.info(`已取消收藏「${word.text}」`, {
          description: '学习记录仍然保留，可随时在我的单词本中重新收藏。',
        })
      }
    } catch (actionError) {
      console.error('[study] 更新收藏状态失败', actionError)
      toast.error('操作失败', { description: '请稍后再试一次。' })
    } finally {
      setPendingAction(null)
    }
  }

  async function handleSetPhase(phase: WordPhase) {
    if (state?.status !== 'ready' || pendingAction) return
    const { word, progress } = state.data
    if (progress?.phase === phase) return
    setPendingAction('phase')
    try {
      await setWordPhase(word.id, phase)
      toast.success(`已标记为「${WORD_PHASE_LABELS[phase]}」`, {
        description: progress
          ? '掌握状态已保存，复习时间已更新。'
          : '已计入今日学习，可在我的单词本查看。',
      })
    } catch (actionError) {
      console.error('[study] 更新掌握状态失败', actionError)
      toast.error('标记失败', { description: '请稍后再试一次。' })
    } finally {
      setPendingAction(null)
    }
  }

  const header = (
    <PageHeader
      title="单词学习"
      description="一张卡片吃透一个词：听发音、看例句、记搭配，再标记自己的掌握程度。"
      actions={
        <Button asChild variant="outline">
          <Link to="/my-words">
            <Bookmark />
            我的单词本
          </Link>
        </Button>
      }
    />
  )

  if (state === null && isLoading) {
    return (
      <div className="flex flex-col gap-6">
        {header}
        <Card variant="dashed">
          <PageLoading label="正在翻开词书…" className="py-16" />
        </Card>
      </div>
    )
  }

  if (error || !state) {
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

  if (state.status === 'no-wordbook') {
    return (
      <div className="flex flex-col gap-6">
        {header}
        <Card variant="dashed">
          <EmptyState
            icon={LibraryBig}
            title="还没有绑定当前词书"
            description="先选择一本词书，就能按顺序开始单词学习；已经收藏的单词和学习记录会一直保存在这台设备上。"
            action={
              <Button asChild>
                <Link to="/vocabulary/wordbooks">
                  去选择词书
                  <ArrowRight />
                </Link>
              </Button>
            }
          />
        </Card>
      </div>
    )
  }

  if (state.status === 'empty') {
    return (
      <div className="flex flex-col gap-6">
        {header}
        <Card variant="dashed">
          <EmptyState
            icon={BookOpen}
            title="这本词书的单词正在整理中"
            description="词书内容准备好后会出现在这里，可以先到词书管理看看其他词书。"
            action={
              <Button asChild variant="outline">
                <Link to="/vocabulary/wordbooks">
                  查看词书管理
                  <ArrowRight />
                </Link>
              </Button>
            }
          />
        </Card>
      </div>
    )
  }

  const data = state.data

  return (
    <div className="flex flex-col gap-5">
      {header}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="honey" dot>
            当前词书
          </Badge>
          <span className="text-small font-medium text-foreground">{data.wordbook.name}</span>
          <span className="text-caption font-normal text-muted-foreground">
            共 {data.total} 个单词
          </span>
        </div>
        <Button asChild variant="outline" size="sm">
          <Link to="/vocabulary/wordbooks">
            <LibraryBig />
            切换词书
          </Link>
        </Button>
      </div>

      <StudyWordCard
        key={data.word.id}
        data={data}
        favoritePending={pendingAction === 'favorite'}
        phasePending={pendingAction === 'phase'}
        navigationDisabled={pendingAction !== null}
        onToggleFavorite={handleToggleFavorite}
        onSetPhase={handleSetPhase}
        onPrev={() => goToWord(data.prevWordId)}
        onNext={() => goToWord(data.nextWordId)}
      />

      <p className="flex items-start gap-2 text-caption font-normal text-muted-foreground">
        <Lightbulb className="mt-0.5 size-3.5 shrink-0 text-honey-foreground" aria-hidden="true" />
        <span>
          仅浏览卡片不会计入学习进度；首次收藏或标记掌握状态后，这个单词会被计为“已学习”并计入今日新词。复习时间会按每次作答表现动态调整：答对逐步延长间隔，连续答对
          4 次进入“已掌握”，答错缩短间隔并重新累计。
        </span>
      </p>
    </div>
  )
}
