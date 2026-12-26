import { Flame } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import type { MyLearningStreak } from '@/types/learning'

interface StreakCardProps {
  streak: MyLearningStreak
  className?: string
}

/** 连续学习天数：今天尚无活动时延续到昨天的连续记录 */
export function StreakCard({ streak, className }: StreakCardProps) {
  const subtitle =
    streak.currentDays === 0
      ? '完成一次单词学习、场景单元或情景模拟，就会开启连续学习的第一天。'
      : streak.todayActive
        ? '今天已经留下学习记录，保持这个节奏，明天再来延续。'
        : '今天完成任意一次学习，就能延续这段连续记录。'

  return (
    <Card className={cn('h-full gap-0 py-0', className)}>
      <div className="flex flex-1 flex-col gap-5 p-5 md:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-honey-soft text-honey-foreground">
              <Flame className="size-5" aria-hidden="true" />
            </span>
            <div className="flex flex-col gap-1">
              <h2 className="text-h3 text-foreground">连续学习天数</h2>
              <p className="text-small text-muted-foreground">每天留下任意学习记录即算活跃一天。</p>
            </div>
          </div>
          <Badge variant={streak.todayActive ? 'success' : 'neutral'} dot>
            {streak.todayActive ? '今日已学习' : '今日待学习'}
          </Badge>
        </div>

        <div className="flex items-end gap-2">
          <span className="text-display tabular-nums text-foreground">{streak.currentDays}</span>
          <span className="pb-1.5 text-small font-medium text-muted-foreground">天连续学习</span>
        </div>

        <p className="text-small text-muted-foreground">{subtitle}</p>

        <div className="mt-auto flex items-center justify-between gap-3 rounded-xl bg-muted/60 px-3.5 py-3">
          <span className="text-caption font-normal text-muted-foreground">累计活跃天数</span>
          <span className="text-h4 tabular-nums text-foreground">
            {streak.totalActiveDays}
            <span className="text-caption font-normal text-muted-foreground"> 天</span>
          </span>
        </div>
      </div>
    </Card>
  )
}
