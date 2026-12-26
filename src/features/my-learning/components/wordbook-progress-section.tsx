import { ArrowRight, LibraryBig } from 'lucide-react'
import { Link } from 'react-router'
import { EmptyState } from '@/components/common/empty-state'
import { ProgressBar } from '@/components/common/progress-bar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import type { WordbookOverview } from '@/types/vocabulary'

interface WordbookProgressSectionProps {
  wordbooks: WordbookOverview[]
  className?: string
}

/** 词书学习进度：完成率与掌握率分开统计，与 D6 保持一致 */
export function WordbookProgressSection({ wordbooks, className }: WordbookProgressSectionProps) {
  return (
    <Card className={cn('gap-0 py-0', className)}>
      <div className="flex flex-col gap-5 p-5 md:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary-hover">
              <LibraryBig className="size-5" aria-hidden="true" />
            </span>
            <div className="flex flex-col gap-1">
              <h2 className="text-h3 text-foreground">词书学习进度</h2>
              <p className="text-small text-muted-foreground">
                完成进度按已学习词数计算，掌握率按基本掌握与已掌握合计计算，两者分开统计。
              </p>
            </div>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link to="/vocabulary/wordbooks">管理词书</Link>
          </Button>
        </div>

        {wordbooks.length === 0 ? (
          <Card variant="dashed">
            <EmptyState
              icon={LibraryBig}
              title="词书内容正在整理中"
              description="词书准备好后会出现在这里，可以先到词书管理看看。"
              action={
                <Button asChild variant="outline">
                  <Link to="/vocabulary/wordbooks">查看词书管理</Link>
                </Button>
              }
            />
          </Card>
        ) : (
          <div className="grid gap-3 md:grid-cols-3">
            {wordbooks.map((wordbook) => {
              const completionPercent = Math.round(wordbook.completionRate)
              const masteryPercent = Math.round(wordbook.masteryRate)

              return (
                <div
                  key={wordbook.id}
                  className={cn(
                    'flex flex-col gap-3 rounded-xl border p-4',
                    wordbook.isActive
                      ? 'border-primary/35 bg-primary-soft/25'
                      : 'border-border bg-background/50',
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-col gap-0.5">
                      <h3 className="text-h4 text-foreground">{wordbook.name}</h3>
                      <span className="text-caption font-normal tabular-nums text-muted-foreground">
                        共 {wordbook.totalWords} 词 · 已学 {wordbook.learnedWords} 词
                      </span>
                    </div>
                    {wordbook.isActive && (
                      <Badge variant="honey" dot>
                        当前词书
                      </Badge>
                    )}
                  </div>

                  <ProgressBar
                    value={wordbook.completionRate}
                    label="完成进度"
                    valueText={`${completionPercent}%`}
                    variant={wordbook.isActive ? 'default' : 'honey'}
                    aria-label={`${wordbook.name} 完成进度 ${completionPercent}%`}
                  />

                  <p className="text-caption font-normal text-muted-foreground">
                    掌握率 {masteryPercent}%（基本掌握 + 已掌握 {wordbook.masteredWords} 词）
                  </p>

                  <div className="mt-auto flex items-center justify-end border-t border-border/70 pt-3">
                    {wordbook.isActive ? (
                      <Button asChild size="sm">
                        <Link to="/vocabulary/study">
                          继续学习
                          <ArrowRight />
                        </Link>
                      </Button>
                    ) : (
                      <Button asChild variant="outline" size="sm">
                        <Link to="/vocabulary/wordbooks">查看词书</Link>
                      </Button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </Card>
  )
}
