import { ArrowRight, Compass } from 'lucide-react'
import { Link } from 'react-router'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import type { MyLearningScenes } from '@/types/learning'

interface ScenesProgressCardProps {
  scenes: MyLearningScenes
  className?: string
}

/** 已完成场景：按单元级学习记录派生，不单独维护场景主表 */
export function ScenesProgressCard({ scenes, className }: ScenesProgressCardProps) {
  const hasCompleted = scenes.completedScenes > 0

  return (
    <Card className={cn('h-full gap-0 py-0', className)}>
      <div className="flex flex-1 flex-col gap-5 p-5 md:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-info-soft text-info">
              <Compass className="size-5" aria-hidden="true" />
            </span>
            <div className="flex flex-col gap-1">
              <h2 className="text-h3 text-foreground">已完成场景</h2>
              <p className="text-small text-muted-foreground">
                已开放场景的全部学习单元完成后，计为已完成场景。
              </p>
            </div>
          </div>
          {scenes.inProgressScenes > 0 && (
            <Badge variant="honey" dot>
              {scenes.inProgressScenes} 个学习中
            </Badge>
          )}
        </div>

        <div className="flex items-end gap-2">
          <span className="text-display tabular-nums text-foreground">
            {scenes.completedScenes}
          </span>
          <span className="pb-1.5 text-small font-medium text-muted-foreground">
            / {scenes.availableSceneCount} 个已开放场景
          </span>
        </div>

        {hasCompleted ? (
          <div className="flex flex-col gap-2 rounded-xl bg-success-soft/60 px-3.5 py-3">
            <span className="text-caption font-normal text-muted-foreground">已完成的场景</span>
            <div className="flex flex-wrap gap-2">
              {scenes.completedSceneNames.map((name) => (
                <Badge key={name} variant="success" dot>
                  {name}
                </Badge>
              ))}
            </div>
          </div>
        ) : (
          <div className="rounded-xl bg-muted/60 px-3.5 py-3">
            <p className="text-small text-muted-foreground">
              {scenes.inProgressScenes > 0
                ? '已经迈出第一步，完成场景内全部学习单元后，这里会点亮它。'
                : '还没有完成的场景，去场景地图挑一个感兴趣的开始吧。'}
            </p>
          </div>
        )}

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-border/70 pt-4">
          <span className="text-caption font-normal text-muted-foreground">
            场景总进度由单元学习记录汇总得出
          </span>
          <Button asChild variant="ghost" size="sm">
            <Link to="/scenarios">
              场景地图
              <ArrowRight />
            </Link>
          </Button>
        </div>
      </div>
    </Card>
  )
}
