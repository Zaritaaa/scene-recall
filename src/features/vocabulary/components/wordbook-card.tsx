import { ArrowRight, LibraryBig } from 'lucide-react'
import { Link } from 'react-router'
import { ProgressBar } from '@/components/common/progress-bar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import type { WordbookOverview } from '@/types/vocabulary'

interface WordbookCardProps {
  overview: WordbookOverview
  onSwitch: (wordbookId: string) => void
  isSwitching: boolean
  switchDisabled?: boolean
}

export function WordbookCard({
  overview,
  onSwitch,
  isSwitching,
  switchDisabled = false,
}: WordbookCardProps) {
  const completionPercent = Math.round(overview.completionRate)
  const masteryPercent = Math.round(overview.masteryRate)

  return (
    <Card
      className={cn(
        'h-full gap-0 py-0',
        overview.isActive && 'border-primary/40 ring-1 ring-primary/10',
      )}
    >
      <div className="flex flex-1 flex-col gap-4 p-5">
        <div className="flex items-start justify-between gap-3">
          <span
            className={cn(
              'flex size-11 shrink-0 items-center justify-center rounded-xl',
              overview.isActive
                ? 'bg-primary-soft text-primary-hover'
                : 'bg-muted text-muted-foreground',
            )}
          >
            <LibraryBig className="size-5" aria-hidden="true" />
          </span>
          {overview.isActive && (
            <Badge variant="honey" dot>
              当前词书
            </Badge>
          )}
        </div>

        <div className="flex flex-col gap-1">
          <h2 className="text-h2 text-foreground">{overview.name}</h2>
          <p className="text-small text-muted-foreground">{overview.description}</p>
        </div>

        <dl className="grid grid-cols-3 gap-2 rounded-xl bg-muted/60 px-3 py-3 text-center">
          <div className="flex flex-col gap-0.5">
            <dt className="text-caption font-normal text-muted-foreground">总词汇量</dt>
            <dd className="text-h3 tabular-nums text-foreground">{overview.totalWords}</dd>
          </div>
          <div className="flex flex-col gap-0.5">
            <dt className="text-caption font-normal text-muted-foreground">已学习</dt>
            <dd className="text-h3 tabular-nums text-foreground">{overview.learnedWords}</dd>
          </div>
          <div className="flex flex-col gap-0.5">
            <dt className="text-caption font-normal text-muted-foreground">已掌握</dt>
            <dd className="text-h3 tabular-nums text-foreground">{overview.masteredWords}</dd>
          </div>
        </dl>

        <div className="flex flex-col gap-1.5">
          <ProgressBar
            value={overview.completionRate}
            label="完成进度"
            valueText={`${completionPercent}%`}
            variant={overview.isActive ? 'default' : 'honey'}
            aria-label={`${overview.name} 完成进度 ${completionPercent}%`}
          />
          <p className="text-caption font-normal text-muted-foreground">
            掌握率 {masteryPercent}%（基本掌握与已掌握合计，与完成度分开统计）
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-border px-5 py-4">
        {overview.isActive ? (
          <>
            <span className="text-small text-muted-foreground">正在学习这本词书</span>
            <Button asChild size="sm">
              <Link to="/vocabulary/study">
                继续学习
                <ArrowRight />
              </Link>
            </Button>
          </>
        ) : (
          <>
            <span className="hidden text-small text-muted-foreground sm:inline">
              切换后进入单词学习
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="ml-auto"
              onClick={() => onSwitch(overview.id)}
              loading={isSwitching}
              disabled={switchDisabled}
            >
              设为当前词书
            </Button>
          </>
        )}
      </div>
    </Card>
  )
}
