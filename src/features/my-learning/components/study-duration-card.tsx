import { Clock } from 'lucide-react'
import { ProgressBar } from '@/components/common/progress-bar'
import { ProgressRing } from '@/components/common/progress-ring'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { formatEffectiveDuration } from '@/services/my-learning'
import type { MyLearningDay, MyLearningToday } from '@/types/learning'

interface StudyDurationCardProps {
  today: MyLearningToday
  recentDays: MyLearningDay[]
  className?: string
}

/** 每日学习时长：今日有效时长与目标进度 + 最近 7 天真实趋势 */
export function StudyDurationCard({ today, recentDays, className }: StudyDurationCardProps) {
  const goalMet =
    today.dailyMinutesGoal > 0 && today.effectiveSeconds >= today.dailyMinutesGoal * 60
  const underOneMinute = today.effectiveSeconds > 0 && today.effectiveSeconds < 60
  const ringValue = underOneMinute ? today.effectiveSeconds : today.effectiveMinutes
  const ringUnit = underOneMinute ? '秒' : '分钟'
  const weekTotalSeconds = recentDays.reduce((sum, day) => sum + day.effectiveSeconds, 0)
  const maxSeconds = Math.max(...recentDays.map((day) => day.effectiveSeconds), 0)

  return (
    <Card className={cn('h-full gap-0 py-0', className)}>
      <div className="flex flex-1 flex-col gap-5 p-5 md:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary-hover">
              <Clock className="size-5" aria-hidden="true" />
            </span>
            <div className="flex flex-col gap-1">
              <h2 className="text-h3 text-foreground">每日学习时长</h2>
              <p className="text-small text-muted-foreground">
                只统计学习页面中的有效操作时间，不按页面打开时长计算。
              </p>
            </div>
          </div>
          {goalMet ? (
            <Badge variant="success" dot>
              今日时长目标已完成
            </Badge>
          ) : (
            <Badge variant="neutral">目标 {today.dailyMinutesGoal} 分钟</Badge>
          )}
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-5">
          <ProgressRing
            value={today.minutesPercent}
            size={108}
            strokeWidth={9}
            variant={goalMet ? 'success' : 'honey'}
            aria-label={`今日有效学习时长：${formatEffectiveDuration(today.effectiveSeconds)}，每日目标 ${today.dailyMinutesGoal} 分钟`}
          >
            <div className="flex flex-col items-center leading-tight">
              <span className="text-h2 tabular-nums text-foreground">{ringValue}</span>
              <span className="mt-0.5 text-caption font-normal text-muted-foreground">
                {ringUnit}
              </span>
            </div>
          </ProgressRing>

          <div className="flex min-w-0 flex-1 flex-col gap-3">
            <div className="flex flex-col gap-1">
              <span className="text-caption font-normal text-muted-foreground">今天已学习</span>
              <p className="text-h1 tabular-nums text-foreground">
                {formatEffectiveDuration(today.effectiveSeconds)}
              </p>
              <p className="text-small text-muted-foreground">
                每日目标 {today.dailyMinutesGoal} 分钟 · 已完成 {Math.round(today.minutesPercent)}%
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="flex flex-col gap-1.5 rounded-xl bg-muted/60 px-3.5 py-3">
                <span className="text-caption font-normal text-muted-foreground">今日新词</span>
                <span className="text-h4 tabular-nums text-foreground">
                  {today.wordsLearned}
                  <span className="text-caption font-normal text-muted-foreground">
                    {' '}
                    / {today.dailyNewWordGoal} 个
                  </span>
                </span>
                <ProgressBar
                  value={today.newWordsPercent}
                  size="sm"
                  showValue={false}
                  aria-label="今日新词目标进度"
                />
              </div>
              <div className="flex flex-col gap-1.5 rounded-xl bg-muted/60 px-3.5 py-3">
                <span className="text-caption font-normal text-muted-foreground">今日复习</span>
                <span className="text-h4 tabular-nums text-foreground">
                  {today.wordsReviewed}
                  <span className="text-caption font-normal text-muted-foreground"> 个</span>
                </span>
                <span className="text-caption font-normal text-muted-foreground">
                  {today.wordsReviewed > 0 ? '已完成巩固' : '暂无复习记录'}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-border/70 bg-background/60 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-small font-medium text-foreground">最近 7 天有效学习时长</h3>
            <span className="text-caption font-normal tabular-nums text-muted-foreground">
              共 {formatEffectiveDuration(weekTotalSeconds)}
            </span>
          </div>
          <ol className="mt-4 grid grid-cols-7 gap-2 sm:gap-3">
            {recentDays.map((day) => (
              <li key={day.date} className="flex flex-col items-center gap-1.5">
                <div className="flex h-24 w-full items-end justify-center">
                  {day.effectiveSeconds > 0 ? (
                    <div
                      className={cn(
                        'w-full max-w-7 rounded-t-full rounded-b-md',
                        day.isToday ? 'bg-primary' : 'bg-honey',
                      )}
                      style={{
                        height: `${Math.max(8, Math.round((day.effectiveSeconds / maxSeconds) * 100))}%`,
                      }}
                      title={`${day.date}：${formatEffectiveDuration(day.effectiveSeconds)}`}
                      aria-hidden="true"
                    />
                  ) : (
                    <div
                      className="h-1.5 w-full max-w-7 rounded-full bg-muted"
                      aria-hidden="true"
                    />
                  )}
                </div>
                <span
                  className={cn(
                    'text-caption',
                    day.isToday
                      ? 'font-medium text-primary-hover'
                      : 'font-normal text-muted-foreground',
                  )}
                >
                  {day.isToday ? '今天' : `周${day.weekdayLabel}`}
                </span>
                <span className="sr-only">
                  {day.date} 有效学习 {formatEffectiveDuration(day.effectiveSeconds)}
                  {day.active ? '，有学习记录' : '，无学习记录'}
                </span>
              </li>
            ))}
          </ol>
          <p className="mt-3 text-caption font-normal text-muted-foreground">
            有效学习时长规则：60
            秒无操作自动暂停，切到后台或离开页面也会暂停；跨零点按实际时间归属当天。
          </p>
        </div>
      </div>
    </Card>
  )
}
