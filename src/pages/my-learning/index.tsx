import { ArrowRight, BookOpen, Compass, Sparkles } from 'lucide-react'
import { Link } from 'react-router'
import { EmptyState } from '@/components/common/empty-state'
import { PageLoading } from '@/components/common/loading'
import { PageHeader } from '@/components/layout/page-header'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { GuestNotice } from '@/features/home/components/guest-notice'
import { MasteryCard } from '@/features/my-learning/components/mastery-card'
import { ScenesProgressCard } from '@/features/my-learning/components/scenes-progress-card'
import { StreakCard } from '@/features/my-learning/components/streak-card'
import { StudyDurationCard } from '@/features/my-learning/components/study-duration-card'
import { WordbookProgressSection } from '@/features/my-learning/components/wordbook-progress-section'
import { useMyLearning } from '@/hooks/use-my-learning'

export function MyLearningPage() {
  const { data, isLoading, error, reload } = useMyLearning()

  const header = (
    <PageHeader
      title="学习数据"
      eyebrow={
        <Badge variant="honey" dot>
          My Learning
        </Badge>
      }
      description="把每一次学习累积成看得见的进步：掌握词汇、有效学习时长、连续天数、完成场景与词书进度，全部来自这台设备上的真实学习记录。"
      actions={
        <>
          <Button asChild size="sm">
            <Link to="/vocabulary/study">
              <BookOpen />
              单词学习
            </Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link to="/scenarios">
              <Compass />
              场景地图
            </Link>
          </Button>
        </>
      }
    />
  )

  if (isLoading) {
    return (
      <div className="flex flex-col gap-5">
        {header}
        <Card variant="dashed">
          <PageLoading label="正在整理学习数据…" className="py-16" />
        </Card>
      </div>
    )
  }

  if (error || !data) {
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

  return (
    <div className="flex flex-col gap-5 md:gap-6">
      {header}
      <GuestNotice />

      {!data.hasLearningRecords && (
        <Card variant="highlight" className="gap-0 py-0">
          <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between md:p-6">
            <div className="flex items-start gap-3">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-honey/25 text-honey-foreground">
                <Sparkles className="size-5" aria-hidden="true" />
              </span>
              <div className="flex flex-col gap-1">
                <h2 className="text-h3 text-foreground">这是你的真实起点，还没有学习记录</h2>
                <p className="max-w-2xl text-small text-muted-foreground">
                  下面五项数据现在都显示为
                  0。完成一次单词学习、场景单元或情景模拟后，这里会实时累计你的进步。
                </p>
              </div>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-3">
              <Button asChild>
                <Link to="/vocabulary/study">
                  开始第一次学习
                  <ArrowRight />
                </Link>
              </Button>
              <Button asChild variant="ghost" size="sm">
                <Link to="/scenarios">或去场景地图看看</Link>
              </Button>
            </div>
          </div>
        </Card>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        <StudyDurationCard
          className="lg:col-span-2"
          today={data.today}
          recentDays={data.recentDays}
        />
        <MasteryCard mastery={data.mastery} />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <StreakCard streak={data.streak} />
        <ScenesProgressCard scenes={data.scenes} />
      </div>

      <WordbookProgressSection wordbooks={data.wordbooks} />
    </div>
  )
}
