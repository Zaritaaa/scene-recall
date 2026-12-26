import { useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { EmptyState } from '@/components/common/empty-state'
import { PageLoading } from '@/components/common/loading'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { DailyGoalModal } from '@/features/home/components/daily-goal-modal'
import { GuestNotice } from '@/features/home/components/guest-notice'
import { HeroSection } from '@/features/home/components/hero-section'
import { LearningPlanCard } from '@/features/home/components/learning-plan-card'
import { ModuleEntries } from '@/features/home/components/module-entries'
import { NewUserGuide } from '@/features/home/components/new-user-guide'
import { SceneCard } from '@/features/home/components/scene-card'
import { SectionHeading } from '@/features/home/components/section-heading'
import { useHomeSummary } from '@/hooks/use-home-summary'

export function HomePage() {
  const { summary, isLoading, error, reload } = useHomeSummary()
  const [goalModalOpen, setGoalModalOpen] = useState(false)

  if (isLoading) {
    return <PageLoading label="正在加载学习数据…" className="py-24" />
  }

  if (error || !summary) {
    return (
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
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <HeroSection summary={summary} />
      <GuestNotice />
      {(!summary.onboardingCompleted || !summary.hasLearningRecords) && (
        <NewUserGuide onboardingCompleted={summary.onboardingCompleted} />
      )}
      <LearningPlanCard summary={summary} onEditDailyGoals={() => setGoalModalOpen(true)} />

      <section className="flex flex-col gap-4">
        <SectionHeading
          title="推荐学习场景"
          description="从熟悉的生活场景开始，把单词放进真实对话里。"
          action={
            <Button asChild variant="ghost" size="sm">
              <Link to="/scenarios">
                全部场景
                <ArrowRight />
              </Link>
            </Button>
          }
        />
        {summary.recommendedScenes.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {summary.recommendedScenes.map((scene) => (
              <SceneCard key={scene.id} scene={scene} />
            ))}
          </div>
        ) : (
          <Card variant="dashed">
            <EmptyState
              preset="empty"
              title="推荐场景准备中"
              description="场景内容整理好后会出现在这里，先去词汇学习热身吧。"
            />
          </Card>
        )}
      </section>

      <ModuleEntries />

      <DailyGoalModal
        open={goalModalOpen}
        onOpenChange={setGoalModalOpen}
        newWordGoal={summary.dailyNewWordGoal}
        minutesGoal={summary.dailyMinutesGoal}
      />
    </div>
  )
}
