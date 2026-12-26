import { ArrowRight, GraduationCap } from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import type { MyLearningMastery } from '@/types/learning'

interface MasteryCardProps {
  mastery: MyLearningMastery
  className?: string
}

const BREAKDOWN = [
  {
    key: 'familiar',
    label: '基本掌握',
    dotClassName: 'bg-info',
    hint: '连续答对 2 次',
  },
  {
    key: 'mastered',
    label: '已掌握',
    dotClassName: 'bg-success',
    hint: '连续答对 4 次',
  },
  {
    key: 'learning',
    label: '学习中',
    dotClassName: 'bg-primary',
    hint: '已学但尚未掌握',
  },
  {
    key: 'due',
    label: '待复习',
    dotClassName: 'bg-warning',
    hint: '已到复习时间',
  },
] as const

/** 累计掌握词汇：与词书无关的全局口径，同一单词只计一次 */
export function MasteryCard({ mastery, className }: MasteryCardProps) {
  const counts: Record<(typeof BREAKDOWN)[number]['key'], number> = {
    familiar: mastery.familiarWords,
    mastered: mastery.masteredWords,
    learning: mastery.learningWords,
    due: mastery.dueCount,
  }

  return (
    <Card className={cn('h-full gap-0 py-0', className)}>
      <div className="flex flex-1 flex-col gap-5 p-5 md:p-6">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-success-soft text-success">
            <GraduationCap className="size-5" aria-hidden="true" />
          </span>
          <div className="flex flex-col gap-1">
            <h2 className="text-h3 text-foreground">累计掌握词汇</h2>
            <p className="text-small text-muted-foreground">基本掌握与已掌握合计。</p>
          </div>
        </div>

        <div className="flex flex-col gap-1.5 rounded-xl bg-success-soft/60 px-4 py-4">
          <div className="flex items-baseline gap-2">
            <span className="text-display tabular-nums text-foreground">
              {mastery.totalMastered}
            </span>
            <span className="text-small font-medium text-muted-foreground">个单词</span>
          </div>
          <p className="text-caption font-normal text-muted-foreground">
            同一个单词在多个场景或多个单元出现，只计一次掌握数量。
          </p>
        </div>

        <dl className="grid grid-cols-2 gap-2.5">
          {BREAKDOWN.map((item) => (
            <div key={item.key} className="flex flex-col gap-1 rounded-xl bg-muted/60 px-3.5 py-3">
              <dt className="flex items-center gap-1.5 text-caption font-normal text-muted-foreground">
                <span
                  className={cn('size-1.5 shrink-0 rounded-full', item.dotClassName)}
                  aria-hidden="true"
                />
                {item.label}
              </dt>
              <dd className="text-h3 tabular-nums text-foreground">
                {counts[item.key]}
                <span className="text-caption font-normal text-muted-foreground"> 个</span>
              </dd>
              <span className="text-caption font-normal text-muted-foreground">{item.hint}</span>
            </div>
          ))}
        </dl>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-4">
          <span className="text-caption font-normal text-muted-foreground">
            已学习 {mastery.learnedTotal} 个单词
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {mastery.dueCount > 0 && (
              <Button asChild variant="secondary" size="sm">
                <Link to="/vocabulary/review">复习 {mastery.dueCount} 个</Link>
              </Button>
            )}
            <Button asChild variant="ghost" size="sm">
              <Link to="/my-words">
                我的单词本
                <ArrowRight />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </Card>
  )
}
