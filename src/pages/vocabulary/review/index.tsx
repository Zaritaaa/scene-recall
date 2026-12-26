import { useState } from 'react'
import { ArrowRight, BookOpen, RotateCcw } from 'lucide-react'
import { Link } from 'react-router'
import { EmptyState } from '@/components/common/empty-state'
import { PageLoading } from '@/components/common/loading'
import { PageHeader } from '@/components/layout/page-header'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { ReviewRulesCard } from '@/features/review/components/review-rules'
import { ReviewSession } from '@/features/review/components/review-session'
import { ReviewStart } from '@/features/review/components/review-start'
import { ReviewSummary } from '@/features/review/components/review-summary'
import { formatReviewTime } from '@/features/review/review-format'
import { useReview } from '@/hooks/use-review'
import { useStudyTimeTracker } from '@/hooks/use-study-time-tracker'
import { toast } from '@/lib/toast'
import { createReviewSession } from '@/services/review'
import type { ReviewQueueItem, ReviewQueueSeed, ReviewSessionAnswer } from '@/types/review'

type ReviewView =
  | { phase: 'idle' }
  | { phase: 'active'; items: ReviewQueueItem[] }
  | { phase: 'summary'; answers: ReviewSessionAnswer[] }

export function VocabularyReviewPage() {
  const { overview, isLoading, error, reload } = useReview()
  const [view, setView] = useState<ReviewView>({ phase: 'idle' })
  const [starting, setStarting] = useState(false)
  useStudyTimeTracker({ type: 'review', enabled: view.phase === 'active' })

  const header = (
    <PageHeader
      title="间隔复习"
      eyebrow={
        <Badge variant="honey" dot>
          动态复习计划
        </Badge>
      }
      description="系统按每个单词的到期时间和历史表现安排复习：答对逐步延长间隔，答错缩短间隔并重新累计。"
      actions={
        <>
          <Button asChild variant="outline" size="sm">
            <Link to="/vocabulary/study">
              <BookOpen />
              单词学习
            </Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link to="/my-words">我的单词本</Link>
          </Button>
        </>
      }
    />
  )

  async function startSession(seeds: readonly ReviewQueueSeed[]) {
    if (seeds.length === 0 || starting) return
    setStarting(true)
    try {
      const items = await createReviewSession(seeds)
      setView({ phase: 'active', items })
    } catch (sessionError) {
      console.error('[review] 生成复习题目失败', sessionError)
      toast.error('无法开始复习', { description: '请稍后再试一次。' })
    } finally {
      setStarting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex flex-col gap-5">
        {header}
        <Card variant="dashed">
          <PageLoading label="正在整理待复习单词…" className="py-16" />
        </Card>
      </div>
    )
  }

  if (error || !overview) {
    return (
      <div className="flex flex-col gap-5">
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

  const dueCount = overview.dueItems.length

  let content
  if (view.phase === 'active') {
    content = (
      <ReviewSession
        items={view.items}
        onFinish={(answers) => setView({ phase: 'summary', answers })}
        onExit={() => setView({ phase: 'idle' })}
      />
    )
  } else if (view.phase === 'summary') {
    content = (
      <ReviewSummary
        answers={view.answers}
        overview={overview}
        onContinue={dueCount > 0 ? () => void startSession(overview.dueItems) : null}
        onDone={() => setView({ phase: 'idle' })}
      />
    )
  } else if (overview.totalLearned === 0) {
    content = (
      <div className="flex flex-col gap-4">
        <Card variant="dashed">
          <EmptyState
            icon={BookOpen}
            title="还没有可以复习的单词"
            description="先到单词学习里收藏或标记掌握状态；新学单词默认 1 天后进入复习计划，之后会根据每次作答表现动态安排。"
            action={
              <div className="flex flex-wrap justify-center gap-2">
                <Button asChild>
                  <Link to="/vocabulary/study">
                    去单词学习
                    <ArrowRight />
                  </Link>
                </Button>
                <Button asChild variant="outline">
                  <Link to="/vocabulary/wordbooks">选择词书</Link>
                </Button>
              </div>
            }
          />
        </Card>
        <ReviewRulesCard />
      </div>
    )
  } else if (dueCount === 0) {
    content = (
      <div className="flex flex-col gap-4">
        <Card variant="dashed">
          <EmptyState
            icon={RotateCcw}
            title="现在没有到期的单词"
            description={
              overview.nextReviewAt
                ? `下一批复习将在 ${formatReviewTime(overview.nextReviewAt)} 到来。已学的 ${overview.totalLearned} 个单词都在按表现动态安排中。`
                : `已学的 ${overview.totalLearned} 个单词暂时没有到期复习安排，可以先去学新词。`
            }
            action={
              <div className="flex flex-wrap justify-center gap-2">
                <Button asChild>
                  <Link to="/vocabulary/study">
                    去单词学习
                    <ArrowRight />
                  </Link>
                </Button>
                <Button asChild variant="outline">
                  <Link to="/my-words">我的单词本</Link>
                </Button>
              </div>
            }
          />
        </Card>
        <ReviewRulesCard />
      </div>
    )
  } else {
    content = (
      <div className="flex flex-col gap-4">
        <ReviewStart overview={overview} onStart={() => void startSession(overview.dueItems)} />
        <ReviewRulesCard />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-5">
      {header}
      {content}
    </div>
  )
}
