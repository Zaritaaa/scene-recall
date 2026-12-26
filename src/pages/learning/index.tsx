import { ArrowRight, Compass } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { EmptyState } from '@/components/common/empty-state'
import { PageLoading } from '@/components/common/loading'
import { PageHeader } from '@/components/layout/page-header'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { UnitLearningSession } from '@/features/learning/components/unit-learning-session'
import { useStudyTimeTracker } from '@/hooks/use-study-time-tracker'
import { useUnitLearning } from '@/hooks/use-unit-learning'

export function ScenarioLearningPage() {
  const { sceneId = '', unitId = '' } = useParams()
  const { state, isLoading, error, reload } = useUnitLearning(sceneId, unitId)
  useStudyTimeTracker({
    type: 'scene_unit',
    enabled: state?.status === 'ready',
    sceneId,
    unitId,
  })

  if (state === null && isLoading) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader backTo="/scenarios" backLabel="返回场景地图" title="场景学习" />
        <Card variant="dashed">
          <PageLoading label="正在打开学习单元…" className="py-16" />
        </Card>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader backTo="/scenarios" backLabel="返回场景地图" title="场景学习" />
        <Card variant="dashed">
          <EmptyState
            preset="error"
            description={error}
            action={
              <div className="flex flex-wrap justify-center gap-2">
                <Button variant="outline" onClick={reload}>
                  重新加载
                </Button>
                <Button asChild variant="ghost">
                  <Link to="/scenarios">返回场景地图</Link>
                </Button>
              </div>
            }
          />
        </Card>
      </div>
    )
  }

  if (!state || state.status === 'not-found') {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader backTo="/scenarios" backLabel="返回场景地图" title="场景学习" />
        <Card variant="dashed">
          <EmptyState
            icon={Compass}
            title="没有找到这个学习单元"
            description="这个学习单元可能还没有开放，回到场景地图看看已经可以学习的场景吧。"
            action={
              <Button asChild>
                <Link to="/scenarios">
                  返回场景地图
                  <ArrowRight />
                </Link>
              </Button>
            }
          />
        </Card>
      </div>
    )
  }

  return <UnitLearningSession key={`${sceneId}:${unitId}`} data={state.data} />
}
