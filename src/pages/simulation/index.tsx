import { useState } from 'react'
import type { ReactNode } from 'react'
import { ArrowRight, BookOpen, Clock, Compass, LibraryBig } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { EmptyState } from '@/components/common/empty-state'
import { PageLoading } from '@/components/common/loading'
import { PageHeader } from '@/components/layout/page-header'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { SimulationIntro } from '@/features/simulation/components/simulation-intro'
import { SimulationResult } from '@/features/simulation/components/simulation-result'
import { SimulationSession } from '@/features/simulation/components/simulation-session'
import { useSimulation } from '@/hooks/use-simulation'
import { useStudyTimeTracker } from '@/hooks/use-study-time-tracker'
import { toast } from '@/lib/toast'
import { startSimulation } from '@/services/simulation'
import type { SimulationAttempt } from '@/types/progress'

export function SimulationPage() {
  const { sceneId, unitId } = useParams()
  return (
    <SimulationPageContent
      key={`${sceneId ?? ''}/${unitId ?? ''}`}
      sceneId={sceneId ?? ''}
      unitId={unitId ?? ''}
    />
  )
}

interface SimulationPageContentProps {
  sceneId: string
  unitId: string
}

function UnavailableHeader({ backTo, backLabel }: { backTo: string; backLabel: string }) {
  return <PageHeader backTo={backTo} backLabel={backLabel} title="情景模拟" />
}

function SimulationPageContent({ sceneId, unitId }: SimulationPageContentProps) {
  const { state, isLoading, error, reload } = useSimulation(sceneId, unitId)
  const [sessionAttempt, setSessionAttempt] = useState<SimulationAttempt | null>(null)
  const [resultAttempt, setResultAttempt] = useState<SimulationAttempt | null>(null)
  const [startPending, setStartPending] = useState(false)

  const readyData = state?.status === 'ready' ? state.data : null
  const activeAttempt = sessionAttempt ?? readyData?.activeAttempt ?? null
  useStudyTimeTracker({
    type: 'simulation',
    enabled:
      !isLoading &&
      !error &&
      readyData !== null &&
      !resultAttempt &&
      activeAttempt?.status === 'in_progress',
    sceneId,
    unitId,
  })

  async function handleStart(): Promise<SimulationAttempt | null> {
    if (startPending) return null
    setStartPending(true)
    try {
      const attempt = await startSimulation(sceneId, unitId)
      setResultAttempt(null)
      setSessionAttempt(attempt)
      return attempt
    } catch (startError) {
      console.error('[simulation] 开始情景模拟失败', startError)
      const message = startError instanceof Error ? startError.message : ''
      toast.error('无法开始情景模拟', {
        description: /[\u4e00-\u9fa5]/.test(message) ? message : '请稍后再试一次。',
      })
      return null
    } finally {
      setStartPending(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex flex-col gap-5">
        <UnavailableHeader backTo="/scenarios" backLabel="返回场景地图" />
        <Card variant="dashed">
          <PageLoading label="正在准备情景模拟…" className="py-16" />
        </Card>
      </div>
    )
  }

  if (error || !state) {
    return (
      <div className="flex flex-col gap-5">
        <UnavailableHeader backTo="/scenarios" backLabel="返回场景地图" />
        <Card variant="dashed">
          <EmptyState
            preset="error"
            description={error ?? undefined}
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

  if (state.status === 'not-found') {
    const scene = state.scene
    return (
      <div className="flex flex-col gap-5">
        <UnavailableHeader
          backTo={scene ? `/scenarios/${scene.id}` : '/scenarios'}
          backLabel={scene ? `返回${scene.nameZh}场景` : '返回场景地图'}
        />
        <Card variant="dashed">
          <EmptyState
            icon={Compass}
            title="没有找到这次情景模拟"
            description={
              scene
                ? `「${scene.nameZh}」里暂时没有这个模拟单元，可能是链接已经调整。可以返回场景详情重新选择要练习的单元。`
                : '这个情景模拟链接可能已经调整，回到场景地图看看已开放的场景吧。'
            }
            action={
              <div className="flex flex-wrap justify-center gap-2">
                {scene && (
                  <Button asChild>
                    <Link to={`/scenarios/${scene.id}`}>
                      返回场景详情
                      <ArrowRight />
                    </Link>
                  </Button>
                )}
                <Button asChild variant={scene ? 'outline' : 'default'}>
                  <Link to="/scenarios">返回场景地图</Link>
                </Button>
              </div>
            }
          />
        </Card>
      </div>
    )
  }

  if (state.status === 'coming-soon') {
    const scene = state.scene
    return (
      <div className="flex flex-col gap-5">
        <UnavailableHeader
          backTo={`/scenarios/${scene.id}`}
          backLabel={`返回${scene.nameZh}场景`}
        />
        <Card variant="dashed">
          <EmptyState
            icon={Clock}
            title={`「${scene.nameZh}」的情景模拟即将开放`}
            description={`「${scene.nameZh}」正在准备中，等关联词汇、学习单元和情景模拟整理好就会开放。可以先去已经开放的咖啡店体验完整的情景模拟。`}
            action={
              <div className="flex flex-wrap justify-center gap-2">
                {scene.id !== 'coffee-shop' && (
                  <Button asChild>
                    <Link to="/scenarios/coffee-shop">
                      去咖啡店练模拟
                      <ArrowRight />
                    </Link>
                  </Button>
                )}
                <Button asChild variant="outline">
                  <Link to={`/scenarios/${scene.id}`}>返回场景详情</Link>
                </Button>
                <Button asChild variant="ghost">
                  <Link to="/scenarios">探索其他场景</Link>
                </Button>
              </div>
            }
          />
        </Card>
      </div>
    )
  }

  if (state.status === 'preparing') {
    const scene = state.scene
    const hasUnits = scene.unitIds.length > 0
    return (
      <div className="flex flex-col gap-5">
        <UnavailableHeader
          backTo={`/scenarios/${scene.id}`}
          backLabel={`返回${scene.nameZh}场景`}
        />
        <Card variant="dashed">
          <EmptyState
            icon={LibraryBig}
            title={`「${scene.nameZh}」的情景模拟正在精编`}
            description={
              hasUnits
                ? '这个单元的连续对话与任务还在精编中。可以返回场景详情先学习其他单元，或去咖啡店体验完整的情景模拟。'
                : `「${scene.nameZh}」已经整理了关联词汇，完整的学习单元和情景模拟还在精编中，准备好后会出现在这里。可以先去咖啡店体验完整的情景模拟。`
            }
            action={
              <div className="flex flex-wrap justify-center gap-2">
                {scene.id !== 'coffee-shop' && (
                  <Button asChild>
                    <Link to="/scenarios/coffee-shop">
                      去咖啡店练模拟
                      <ArrowRight />
                    </Link>
                  </Button>
                )}
                <Button asChild variant={scene.id === 'coffee-shop' ? 'default' : 'outline'}>
                  <Link to={`/scenarios/${scene.id}`}>返回场景详情</Link>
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

  const data = state.data
  const { scene, unit } = data

  let content: ReactNode
  if (resultAttempt) {
    content = (
      <SimulationResult
        data={data}
        attempt={resultAttempt}
        onRetry={() => void handleStart()}
        retrying={startPending}
      />
    )
  } else if (activeAttempt) {
    content = (
      <SimulationSession
        key={activeAttempt.id}
        data={data}
        attempt={activeAttempt}
        onAttemptChange={setSessionAttempt}
        onComplete={(completed) => {
          setResultAttempt(completed)
          setSessionAttempt(null)
        }}
        onRestart={handleStart}
      />
    )
  } else {
    content = (
      <SimulationIntro data={data} onStart={() => void handleStart()} starting={startPending} />
    )
  }

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        backTo={`/scenarios/${scene.id}`}
        backLabel={`返回${scene.nameZh}场景`}
        title="情景模拟"
        eyebrow={
          <Badge variant="honey" dot>
            情景模拟
          </Badge>
        }
        description={`${scene.nameZh} · 第 ${data.unitIndex + 1} / ${data.unitTotal} 个单元 · ${unit.titleZh ?? unit.title}：${unit.simulation.title}`}
        actions={
          activeAttempt && !resultAttempt ? null : (
            <Button asChild variant="outline" size="sm">
              <Link to={`/scenarios/${scene.id}/units/${unit.id}`}>
                <BookOpen aria-hidden="true" />
                查看单元学习
              </Link>
            </Button>
          )
        }
      />
      {content}
    </div>
  )
}
