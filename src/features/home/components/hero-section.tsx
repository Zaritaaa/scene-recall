import { useState } from 'react'
import { ArrowRight, Compass, RotateCcw } from 'lucide-react'
import { Link } from 'react-router'
import { ProgressBar } from '@/components/common/progress-bar'
import { ProgressRing } from '@/components/common/progress-ring'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { secondsToWholeMinutes } from '@/services/stats'
import type { HomeSummary } from '@/types/home'

function getGreeting(hour: number): string {
  if (hour < 5) return '夜深了'
  if (hour < 12) return '早上好'
  if (hour < 14) return '中午好'
  if (hour < 18) return '下午好'
  return '晚上好'
}

function getHeroSubtitle(summary: HomeSummary): string {
  if (!summary.onboardingCompleted) {
    return '先设置学习方向和词书，SceneRecall 会按你的节奏安排每天的学习内容。'
  }
  if (summary.dailyNewWordGoal > 0 && summary.today.wordsLearned >= summary.dailyNewWordGoal) {
    return '今天的新词目标已经完成，做得不错。可以复习巩固，或去场景里练一练。'
  }
  if (summary.today.wordsLearned > 0) {
    return `今天已学 ${summary.today.wordsLearned} 个新词，继续向 ${summary.dailyNewWordGoal} 个的小目标前进。`
  }
  if (summary.hasLearningRecords) {
    return `新的一天，从 ${summary.dailyNewWordGoal} 个新词开始，把学过的表达慢慢用起来。`
  }
  return `每天 ${summary.dailyNewWordGoal} 个新词、${summary.dailyMinutesGoal} 分钟，从咖啡店点单到机场出行，学完就能用。`
}

export function HeroSection({ summary }: { summary: HomeSummary }) {
  const [greeting] = useState(() => getGreeting(new Date().getHours()))
  const { today } = summary
  const todayMinutes = secondsToWholeMinutes(today.effectiveSeconds)
  const newGoalMet = summary.dailyNewWordGoal > 0 && today.wordsLearned >= summary.dailyNewWordGoal
  const hasDueWords = summary.dueWordCount > 0

  return (
    <section className="relative overflow-hidden rounded-2xl border border-border bg-card p-6 shadow-card md:p-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full bg-primary-soft/80 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-40 -bottom-28 size-64 rounded-full bg-honey-soft blur-3xl"
      />
      <div className="relative grid gap-6 xl:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] xl:items-center xl:gap-10">
        <div className="flex flex-col items-start">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="honey" dot>
              {greeting}
            </Badge>
            {summary.learningGoalLabel && (
              <Badge variant="neutral">学习目标 · {summary.learningGoalLabel}</Badge>
            )}
          </div>
          <h1 className="mt-4 text-[1.75rem] leading-9 font-semibold tracking-tight text-foreground md:text-display">
            今天也来，把英语用进生活里。
          </h1>
          <p className="mt-3 max-w-xl text-body text-muted-foreground">
            {getHeroSubtitle(summary)}
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button asChild size="lg">
              <Link to="/vocabulary/study">
                开始学习
                <ArrowRight />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link to="/scenarios">
                <Compass />
                浏览场景地图
              </Link>
            </Button>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-background/85 p-5 backdrop-blur-sm">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-h3 text-foreground">今日学习</h2>
            {newGoalMet && (
              <Badge variant="success" dot>
                新词目标已完成
              </Badge>
            )}
          </div>

          <div className="mt-4 flex items-center gap-4 sm:gap-5">
            <ProgressRing
              value={today.newWordsPercent}
              size={108}
              strokeWidth={9}
              variant={newGoalMet ? 'success' : 'default'}
              aria-label={`今日新词进度：已学 ${today.wordsLearned} 个，目标 ${summary.dailyNewWordGoal} 个`}
            >
              <div className="flex flex-col items-center leading-tight">
                <span className="text-h3 tabular-nums text-foreground">
                  {today.wordsLearned}
                  <span className="text-small font-normal text-muted-foreground">
                    /{summary.dailyNewWordGoal}
                  </span>
                </span>
                <span className="mt-0.5 text-caption font-normal text-muted-foreground">
                  今日新词
                </span>
              </div>
            </ProgressRing>

            <div className="flex min-w-0 flex-1 flex-col gap-3.5">
              <div className="flex flex-col gap-1.5">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-small text-muted-foreground">学习时长</span>
                  <span className="text-small font-medium tabular-nums text-foreground">
                    {todayMinutes} / {summary.dailyMinutesGoal} 分钟
                  </span>
                </div>
                <ProgressBar
                  value={today.minutesPercent}
                  size="sm"
                  variant="honey"
                  showValue={false}
                  aria-label="今日学习时长进度"
                />
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-small text-muted-foreground">今日复习</span>
                <span className="text-small font-medium tabular-nums text-foreground">
                  {today.wordsReviewed} 个
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between gap-3 border-t border-border pt-4">
            <div className="flex items-center gap-2.5">
              <span
                className={cn(
                  'flex size-8 shrink-0 items-center justify-center rounded-lg',
                  hasDueWords ? 'bg-warning-soft text-warning' : 'bg-muted text-muted-foreground',
                )}
              >
                <RotateCcw className="size-4" aria-hidden="true" />
              </span>
              <div className="leading-tight">
                <div className="text-caption font-normal text-muted-foreground">待复习单词</div>
                <div className="text-small font-medium text-foreground">
                  <span className="tabular-nums">{summary.dueWordCount}</span> 个
                </div>
              </div>
            </div>
            <Button asChild variant={hasDueWords ? 'secondary' : 'ghost'} size="sm">
              <Link to="/vocabulary/review">
                {hasDueWords ? '去复习' : '查看'}
                <ArrowRight />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
