import { ArrowLeft, ArrowRight, Clock, Compass, Lightbulb, LibraryBig } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { EmptyState } from '@/components/common/empty-state'
import { PageLoading } from '@/components/common/loading'
import { PageHeader } from '@/components/layout/page-header'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { SceneDetailHero } from '@/features/scenarios/components/scene-detail-hero'
import { SceneUnitCard } from '@/features/scenarios/components/scene-unit-card'
import { useSceneDetail } from '@/hooks/use-scene-detail'

export function ScenarioDetailPage() {
  const { sceneId } = useParams()
  const { data, isLoading, error, reload } = useSceneDetail(sceneId ?? '')

  if (data === null && isLoading) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader backTo="/scenarios" backLabel="返回场景地图" title="场景详情" />
        <Card variant="dashed">
          <PageLoading label="正在打开场景…" className="py-16" />
        </Card>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader backTo="/scenarios" backLabel="返回场景地图" title="场景详情" />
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

  if (!data) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader backTo="/scenarios" backLabel="返回场景地图" title="场景详情" />
        <Card variant="dashed">
          <EmptyState
            icon={Compass}
            title="没有找到这个场景"
            description="这个场景可能已经调整，回到场景地图看看其他已开放场景吧。"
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

  const { scene } = data
  const isComingSoon = scene.status === 'coming_soon'
  const hasUnits = data.units.length > 0
  const coffeeShopFallback = scene.id !== 'coffee-shop'

  return (
    <div className="flex flex-col gap-5">
      <Link
        to="/scenarios"
        className="inline-flex w-fit items-center gap-1.5 rounded-sm text-small font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/30 focus-visible:outline-none"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        返回场景地图
      </Link>

      <SceneDetailHero data={data} />

      {isComingSoon ? (
        <Card variant="dashed">
          <EmptyState
            icon={Clock}
            title="这个场景即将上线"
            description={`「${scene.nameZh}」正在准备中，等关联词汇、学习单元和情景模拟整理好就会开放。可以先从已经开放的场景开始学习。`}
            action={
              <div className="flex flex-wrap justify-center gap-2">
                {coffeeShopFallback && (
                  <Button asChild>
                    <Link to="/scenarios/coffee-shop">
                      先去咖啡店学习
                      <ArrowRight />
                    </Link>
                  </Button>
                )}
                <Button asChild variant="outline">
                  <Link to="/scenarios">探索其他场景</Link>
                </Button>
              </div>
            }
          />
        </Card>
      ) : !hasUnits ? (
        <Card variant="dashed">
          <EmptyState
            icon={LibraryBig}
            title="学习单元正在精编中"
            description={`「${scene.nameZh}」已经整理了 ${data.wordCount} 个关联词汇，完整的学习单元和情景模拟还在精编中，准备好后会出现在这里。可以先去咖啡店体验完整的六步学习流程。`}
            action={
              <div className="flex flex-wrap justify-center gap-2">
                {coffeeShopFallback && (
                  <Button asChild>
                    <Link to="/scenarios/coffee-shop">
                      去咖啡店学习
                      <ArrowRight />
                    </Link>
                  </Button>
                )}
                <Button asChild variant="outline">
                  <Link to="/scenarios">返回场景地图</Link>
                </Button>
              </div>
            }
          />
        </Card>
      ) : (
        <>
          <section className="flex flex-col gap-3">
            <div className="flex flex-wrap items-end justify-between gap-2 px-1">
              <div className="flex flex-col gap-1">
                <h2 className="text-h2 text-foreground">学习单元</h2>
                <p className="text-small text-muted-foreground">
                  共 {data.totalUnits} 个单元，建议按顺序完成，也可以自由选择任意单元开始。
                </p>
              </div>
              <span className="text-caption font-normal tabular-nums text-muted-foreground">
                已完成 {data.completedUnits} / {data.totalUnits}
              </span>
            </div>

            <div className="flex flex-col gap-3">
              {data.units.map((item, index) => (
                <SceneUnitCard key={item.unit.id} sceneId={scene.id} item={item} index={index} />
              ))}
            </div>
          </section>

          <p className="flex items-start gap-2 px-1 text-caption font-normal text-muted-foreground">
            <Lightbulb
              className="mt-0.5 size-3.5 shrink-0 text-honey-foreground"
              aria-hidden="true"
            />
            <span>
              完成单元里的情景模拟并进入学习总结后，单元才算完成；模拟正确率只作为练习反馈，不影响继续学习。单元卡片和场景头部的「情景模拟」可以单独进入连续对话练习，独立模拟成绩不会改变单元完成进度。所有学习进度都保存在当前浏览器，清除浏览器数据会丢失记录。
            </span>
          </p>
        </>
      )}
    </div>
  )
}
