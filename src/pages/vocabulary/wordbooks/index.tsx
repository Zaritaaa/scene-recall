import { useState } from 'react'
import { ArrowRight, Bookmark, Lightbulb } from 'lucide-react'
import { Link } from 'react-router'
import { EmptyState } from '@/components/common/empty-state'
import { PageLoading } from '@/components/common/loading'
import { PageHeader } from '@/components/layout/page-header'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { WordbookCard } from '@/features/vocabulary/components/wordbook-card'
import { useWordbooks } from '@/hooks/use-wordbooks'
import { toast } from '@/lib/toast'
import { saveActiveWordbook } from '@/services/learning-plan'

export function WordbooksPage() {
  const { data, isLoading, error, reload } = useWordbooks()
  const [switchingId, setSwitchingId] = useState<string | null>(null)

  async function handleSwitch(wordbookId: string) {
    if (switchingId || !data) return
    const target = data.overviews.find((item) => item.id === wordbookId)
    setSwitchingId(wordbookId)
    try {
      await saveActiveWordbook(wordbookId)
      toast.success(`已切换到「${target?.name ?? '所选词书'}」`, {
        description: '之后进入单词学习会从这本词书开始。',
      })
    } catch (switchError) {
      console.error('[wordbooks] 切换词书失败', switchError)
      toast.error('切换词书失败', { description: '请稍后再试一次。' })
    } finally {
      setSwitchingId(null)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="词书管理"
        description="选择当前学习的词书，查看每本词书的词汇量、学习进度与掌握情况。"
        actions={
          <>
            <Button asChild variant="outline">
              <Link to="/my-words">
                <Bookmark />
                我的单词本
              </Link>
            </Button>
            <Button asChild>
              <Link to="/vocabulary/study">
                开始学习
                <ArrowRight />
              </Link>
            </Button>
          </>
        }
      />

      {isLoading && !data ? (
        <Card variant="dashed">
          <PageLoading label="正在加载词书…" className="py-16" />
        </Card>
      ) : error || !data ? (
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
      ) : (
        <>
          {data.overviews.length === 0 ? (
            <Card variant="dashed">
              <EmptyState
                preset="empty"
                title="词书正在准备中"
                description="词书内容整理好后会出现在这里，可以先到场景地图看看。"
              />
            </Card>
          ) : (
            <div className="grid gap-4 xl:grid-cols-3">
              {data.overviews.map((overview) => (
                <WordbookCard
                  key={overview.id}
                  overview={overview}
                  onSwitch={handleSwitch}
                  isSwitching={switchingId === overview.id}
                  switchDisabled={switchingId !== null}
                />
              ))}
            </div>
          )}

          <Card variant="muted" className="py-4">
            <CardContent className="flex items-start gap-3">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-card text-honey-foreground">
                <Lightbulb className="size-4" aria-hidden="true" />
              </span>
              <div className="flex flex-col gap-1">
                <p className="text-small font-medium text-foreground">关于词书进度</p>
                <p className="text-small text-muted-foreground">
                  同一个单词出现在多本词书时只保留一条学习记录，不会重复计数；完成度按已学习词数计算，掌握率按“基本掌握
                  + 已掌握”计算，两者分开统计。
                </p>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  )
}
