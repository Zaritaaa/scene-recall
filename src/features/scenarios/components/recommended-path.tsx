import { Fragment } from 'react'
import { ArrowRight, Check, Route, Sparkles } from 'lucide-react'
import { Link } from 'react-router'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { getCategoryVisual } from '@/features/scenarios/scene-visuals'
import { cn } from '@/lib/utils'
import type { SceneMapData, SceneMapNode } from '@/types/scenario'

function getPathNodeBadge(node: SceneMapNode) {
  if (node.isRecommended) return { label: '当前推荐', variant: 'default' as const }
  if (node.status === 'completed') return { label: '已完成', variant: 'success' as const }
  if (node.status === 'preparing') return { label: '单元精编中', variant: 'honey' as const }
  if (node.status === 'in_progress') return { label: '学习中', variant: 'info' as const }
  return { label: '可开始', variant: 'neutral' as const }
}

function PathNode({ node, index }: { node: SceneMapNode; index: number }) {
  const badge = getPathNodeBadge(node)
  const visual = getCategoryVisual(node.categoryId)
  const isCompleted = node.status === 'completed'
  const isPreparing = node.status === 'preparing'

  return (
    <Link
      to={`/scenarios/${node.scene.id}`}
      aria-label={`${node.scene.nameZh}场景，${badge.label}`}
      className={cn(
        'group flex min-w-[172px] flex-1 flex-col gap-2 rounded-2xl border p-3 outline-none transition-[transform,box-shadow,border-color] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-sm focus-visible:ring-3 focus-visible:ring-ring/35 active:scale-[0.985] lg:min-w-0',
        node.isRecommended
          ? 'border-primary/40 bg-card shadow-card'
          : isCompleted
            ? 'border-success/30 bg-success-soft/45'
            : isPreparing
              ? 'border-dashed border-border-strong bg-card/55'
              : 'border-border bg-card/80',
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span
          className={cn(
            'flex size-6 shrink-0 items-center justify-center rounded-full text-caption font-semibold tabular-nums',
            isCompleted
              ? 'bg-success text-white'
              : node.isRecommended
                ? 'bg-primary text-primary-foreground shadow-xs'
                : isPreparing
                  ? 'bg-muted text-muted-foreground'
                  : 'bg-primary-soft text-primary-hover',
          )}
          aria-hidden="true"
        >
          {isCompleted ? <Check className="size-3.5" /> : index + 1}
        </span>
        <Badge variant={badge.variant}>{badge.label}</Badge>
      </div>

      <div className="flex flex-col gap-0.5">
        <div className="flex flex-wrap items-baseline gap-x-1.5">
          <span className="text-h4 text-foreground">{node.scene.nameZh}</span>
          <span className="text-caption font-normal text-muted-foreground">{node.scene.name}</span>
        </div>
        <span className="text-caption font-normal text-muted-foreground">
          {isPreparing
            ? `已整理关联词汇 ${node.wordCount} 个`
            : `已完成 ${node.completedUnits}/${node.totalUnits} 单元`}
        </span>
      </div>

      {!isPreparing && (
        <div className="mt-auto h-1 w-full overflow-hidden rounded-full bg-progress-track">
          <div
            className="h-full rounded-full transition-[width] duration-500 ease-out"
            style={{
              width: `${node.progressPercent}%`,
              backgroundColor: isCompleted ? 'var(--success)' : visual.color,
            }}
          />
        </div>
      )}
    </Link>
  )
}

/** 推荐学习路径：按开放顺序串起咖啡店 → 餐厅 → 机场，并标出当前推荐起点 */
export function RecommendedPath({ data }: { data: SceneMapData }) {
  const { recommendedPath, recommendedSceneId, summary } = data
  const recommendedNode = recommendedSceneId
    ? (recommendedPath.find((node) => node.scene.id === recommendedSceneId) ?? null)
    : null
  const reviewNode =
    recommendedPath.find((node) => node.totalUnits > 0) ?? recommendedPath[0] ?? null
  const primaryNode = recommendedNode ?? reviewNode

  const ctaLabel = recommendedNode
    ? recommendedNode.status === 'in_progress'
      ? `继续${recommendedNode.scene.nameZh}学习`
      : `从${recommendedNode.scene.nameZh}开始`
    : reviewNode && reviewNode.totalUnits > 0
      ? `复习${reviewNode.scene.nameZh}`
      : '查看场景地图'

  const subtitle = recommendedNode
    ? `沿着开放场景一路练习，建议先从${recommendedNode.scene.nameZh}开始；其他场景也可以自由探索。`
    : reviewNode && reviewNode.totalUnits > 0
      ? '当前开放的学习单元已经完成，可以随时复习；更多场景单元正在精编中。'
      : '更多场景正在准备中，可以先自由探索已开放的场景。'

  return (
    <Card className="relative gap-0 overflow-hidden border-honey/40 bg-gradient-to-br from-honey-soft via-[#fdf7ee] to-card py-0">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 -right-12 size-44 rounded-full bg-honey/20 blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-16 -left-10 size-36 rounded-full bg-primary/10 blur-2xl"
      />

      <div className="relative flex flex-col gap-4 p-4 md:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div className="flex min-w-0 items-start gap-3">
            <span
              className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-honey/20 text-honey-foreground shadow-xs"
              aria-hidden="true"
            >
              <Route className="size-5" />
            </span>
            <div className="flex min-w-0 flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-h3 text-foreground">推荐学习路径</h2>
                <span className="inline-flex items-center gap-1 rounded-full bg-card/80 px-2 py-0.5 text-caption font-normal text-muted-foreground">
                  <Sparkles className="size-3 text-honey-foreground" aria-hidden="true" />
                  已开放 {summary.availableScenes}/{summary.totalScenes} 个场景 · 已完成{' '}
                  {summary.completedUnits}/{summary.totalUnits} 个单元
                </span>
              </div>
              <p className="max-w-2xl text-small text-muted-foreground">{subtitle}</p>
            </div>
          </div>

          {primaryNode && (
            <Button asChild size="sm" className="w-fit shrink-0">
              <Link to={`/scenarios/${primaryNode.scene.id}`}>
                {ctaLabel}
                <ArrowRight />
              </Link>
            </Button>
          )}
        </div>

        {recommendedPath.length > 0 && (
          <div className="scrollbar-none flex items-stretch gap-1 overflow-x-auto pb-1 lg:overflow-visible">
            {recommendedPath.map((node, index) => (
              <Fragment key={node.scene.id}>
                {index > 0 && (
                  <span aria-hidden="true" className="flex w-6 shrink-0 items-center lg:w-8">
                    <span className="w-full border-t-2 border-dashed border-border-strong" />
                  </span>
                )}
                <PathNode node={node} index={index} />
              </Fragment>
            ))}
          </div>
        )}
      </div>
    </Card>
  )
}
