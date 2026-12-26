import { ArrowRight, BookOpen, Clock, RotateCcw } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { formatReviewTime } from '@/features/review/review-format'
import type { WordPhase } from '@/types/progress'
import type { ReviewOverview } from '@/types/review'

interface ReviewStartProps {
  overview: ReviewOverview
  onStart: () => void
}

const PHASE_BREAKDOWN: readonly { phase: WordPhase; label: string; className: string }[] = [
  { phase: 'learning', label: '学习中', className: 'bg-primary-soft text-primary-hover' },
  { phase: 'familiar', label: '基本掌握', className: 'bg-info-soft text-info' },
  { phase: 'mastered', label: '已掌握', className: 'bg-success-soft text-success' },
]

/** 复习首页：待复习概览 + 开始入口 + 规则说明 */
export function ReviewStart({ overview, onStart }: ReviewStartProps) {
  const dueCount = overview.dueItems.length
  const breakdown = PHASE_BREAKDOWN.map((item) => ({
    ...item,
    count: overview.dueItems.filter((seed) => seed.progress.phase === item.phase).length,
  })).filter((item) => item.count > 0)

  return (
    <Card className="relative gap-0 overflow-hidden border-honey/40 bg-gradient-to-br from-honey-soft via-[#fdf7ee] to-card py-0">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 -right-12 size-48 rounded-full bg-honey/20 blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-16 -left-10 size-40 rounded-full bg-primary/10 blur-2xl"
      />

      <div className="relative flex flex-col gap-5 p-4 md:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 items-start gap-3.5">
            <span
              className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-honey/20 text-honey-foreground shadow-xs"
              aria-hidden="true"
            >
              <RotateCcw className="size-5.5" />
            </span>
            <div className="flex min-w-0 flex-col gap-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-h2 text-foreground">有 {dueCount} 个单词到复习时间了</h2>
                <Badge variant="honey" dot>
                  间隔复习
                </Badge>
              </div>
              <p className="max-w-2xl text-small text-muted-foreground">
                每次作答都会影响下次复习时间：答对逐步延长间隔，答错缩短间隔并重新累计。按到期先后逐个完成，就能把单词稳稳记住。
              </p>
            </div>
          </div>

          <Button type="button" size="lg" onClick={onStart} className="w-full shrink-0 sm:w-auto">
            开始复习
            <ArrowRight aria-hidden="true" />
          </Button>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-3">
          <div className="flex flex-col gap-0.5 rounded-2xl border border-white/70 bg-card/80 p-3.5 shadow-xs">
            <span className="text-caption font-normal text-muted-foreground">本次待复习</span>
            <span className="text-h2 tabular-nums text-foreground">{dueCount} 个</span>
            <span className="text-caption font-normal text-muted-foreground">越早到期越先复习</span>
          </div>
          <div className="flex flex-col gap-0.5 rounded-2xl border border-white/70 bg-card/80 p-3.5 shadow-xs">
            <span className="text-caption font-normal text-muted-foreground">已学单词</span>
            <span className="text-h2 tabular-nums text-foreground">{overview.totalLearned} 个</span>
            <span className="text-caption font-normal text-muted-foreground">
              全部按表现安排复习
            </span>
          </div>
          <div className="flex flex-col gap-0.5 rounded-2xl border border-white/70 bg-card/80 p-3.5 shadow-xs">
            <span className="text-caption font-normal text-muted-foreground">下一批复习</span>
            <span className="text-h3 tabular-nums text-foreground">
              {overview.nextReviewAt ? formatReviewTime(overview.nextReviewAt) : '完成本轮后更新'}
            </span>
            <span className="text-caption font-normal text-muted-foreground">
              {overview.nextReviewAt ? '完成本轮后继续动态计算' : '答完后会立即算出下次时间'}
            </span>
          </div>
        </div>

        {breakdown.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 border-t border-border/70 pt-4">
            <span className="inline-flex items-center gap-1.5 text-caption font-normal text-muted-foreground">
              <Clock className="size-3.5" aria-hidden="true" />
              本次到期的单词包括：
            </span>
            {breakdown.map((item) => (
              <span
                key={item.phase}
                className={`rounded-full px-2.5 py-1 text-caption font-medium ${item.className}`}
              >
                {item.label} {item.count} 个
              </span>
            ))}
            {breakdown.some((item) => item.phase === 'mastered') && (
              <span className="inline-flex items-center gap-1 text-caption font-normal text-muted-foreground">
                <BookOpen className="size-3.5" aria-hidden="true" />
                已掌握的单词到期后也需要定期复查
              </span>
            )}
          </div>
        )}
      </div>
    </Card>
  )
}
