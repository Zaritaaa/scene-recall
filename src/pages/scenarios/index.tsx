import { useState } from 'react'
import { Lightbulb } from 'lucide-react'
import { EmptyState } from '@/components/common/empty-state'
import { PageLoading } from '@/components/common/loading'
import { PageHeader } from '@/components/layout/page-header'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import {
  SceneCategoryFilter,
  type CategoryFilterValue,
} from '@/features/scenarios/components/category-filter'
import { RecommendedPath } from '@/features/scenarios/components/recommended-path'
import { SceneMapRegion } from '@/features/scenarios/components/scene-map-region'
import { useSceneMap } from '@/hooks/use-scene-map'

export function ScenarioMapPage() {
  const { data, isLoading, error, reload } = useSceneMap()
  const [activeCategory, setActiveCategory] = useState<CategoryFilterValue>('all')

  if (data === null && isLoading) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader
          title="场景地图"
          description="15 个真实生活与职场场景，按类别铺开在一张探索地图上。从咖啡店开始，也可以自由探索你喜欢的话题。"
        />
        <Card variant="dashed">
          <PageLoading label="正在展开场景地图…" className="py-16" />
        </Card>
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader title="场景地图" description="每一张场景卡片都是一次真实交流的入口。" />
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

  const visibleRegions =
    activeCategory === 'all'
      ? data.regions
      : data.regions.filter((region) => region.category.id === activeCategory)

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="场景地图"
        description="从咖啡店开始，沿推荐路径一步步练习；也可以按类别自由探索，随时进入任何已开放场景。"
        actions={
          <>
            <Badge variant="secondary" className="h-7 px-3">
              {data.summary.totalScenes} 个场景 · {data.summary.availableScenes} 个已开放
            </Badge>
            <Badge variant="default" className="h-7 px-3">
              已完成 {data.summary.completedScenes} 个场景
            </Badge>
          </>
        }
      />

      <RecommendedPath data={data} />

      <div className="sticky top-14 z-10 -mx-4 border-y border-border/60 bg-background/85 px-4 py-2.5 backdrop-blur-xl md:static md:mx-0 md:border-0 md:bg-transparent md:p-0 md:backdrop-blur-none">
        <SceneCategoryFilter
          regions={data.regions}
          active={activeCategory}
          onChange={setActiveCategory}
          className="shadow-xs"
        />
      </div>

      <section
        aria-label="场景探索地图"
        className="scene-map-canvas relative flex flex-col gap-4 rounded-3xl border border-border p-3 shadow-card md:gap-5 md:p-5"
      >
        {visibleRegions.map((region) => {
          const regionIndex = data.regions.findIndex(
            (item) => item.category.id === region.category.id,
          )
          return (
            <SceneMapRegion
              key={region.category.id}
              region={region}
              regionIndex={Math.max(regionIndex, 0)}
            />
          )
        })}
      </section>

      <p className="flex items-start gap-2 px-1 text-caption font-normal text-muted-foreground">
        <Lightbulb className="mt-0.5 size-3.5 shrink-0 text-honey-foreground" aria-hidden="true" />
        <span>
          点击已开放场景查看详情并进入学习；标记“即将上线”的场景正在整理词汇与对话，暂时不能进入。所有学习进度都保存在当前浏览器，清除浏览器数据会丢失记录。
        </span>
      </p>
    </div>
  )
}
