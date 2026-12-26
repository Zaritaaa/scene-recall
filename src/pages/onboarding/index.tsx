import { useLiveQuery } from 'dexie-react-hooks'
import { EmptyState } from '@/components/common/empty-state'
import { PageLoading } from '@/components/common/loading'
import { PageHeader } from '@/components/layout/page-header'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { OnboardingFlow } from '@/features/onboarding/onboarding-flow'
import { loadOnboardingData } from '@/services/learning-plan'

export function OnboardingPage() {
  const result = useLiveQuery(async () => {
    try {
      const data = await loadOnboardingData()
      return { ok: true as const, ...data }
    } catch (error) {
      console.error('[onboarding] 加载学习计划失败', error)
      return { ok: false as const }
    }
  }, [])

  if (result === undefined) {
    return <PageLoading label="正在加载学习计划…" />
  }

  if (!result.ok) {
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
        <PageHeader title="设置学习计划" backTo="/" backLabel="返回首页" />
        <Card variant="dashed">
          <EmptyState
            preset="error"
            action={
              <Button variant="outline" onClick={() => window.location.reload()}>
                重新加载
              </Button>
            }
          />
        </Card>
      </div>
    )
  }

  const { profile, wordbooks } = result
  const isEditing = profile.onboardingCompleted

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <PageHeader
        backTo="/"
        backLabel="返回首页"
        eyebrow={<Badge variant="neutral">{isEditing ? '学习计划' : '首次引导'}</Badge>}
        title={isEditing ? '调整学习计划' : '设置你的学习计划'}
        description="选择学习方向和英语水平，再选一本想学的词书。设置会保存在当前浏览器中。"
      />
      <OnboardingFlow initialProfile={profile} wordbooks={wordbooks} />
    </div>
  )
}
