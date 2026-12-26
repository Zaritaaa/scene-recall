import { ArrowRight, BookOpen, Layers, MessageCircle, Sparkles } from 'lucide-react'
import { Link } from 'react-router'
import { ProgressRing } from '@/components/common/progress-ring'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { SceneGlyph } from '@/features/scenarios/components/scene-glyph'
import { SceneStatusBadge } from '@/features/scenarios/components/scene-status-badge'
import { getCategoryVisual } from '@/features/scenarios/scene-visuals'
import { assetUrl } from '@/lib/asset-url'
import type { SceneDetailData } from '@/types/scenario'

/** 场景详情头图区：封面插画、类别、状态、进度与主操作 */
export function SceneDetailHero({ data }: { data: SceneDetailData }) {
  const { scene } = data
  const visual = getCategoryVisual(scene.categoryId)
  const isComingSoon = scene.status === 'coming_soon'
  const hasUnits = data.totalUnits > 0
  const firstUnitId = scene.unitIds[0] ?? null
  const ctaUnitId = data.isCompleted ? firstUnitId : (data.recommendedUnitId ?? firstUnitId)
  const ctaLabel = data.isCompleted
    ? '复习场景'
    : data.completedUnits > 0 || data.inProgressUnits > 0
      ? '继续学习'
      : '开始学习'

  return (
    <Card className="gap-0 overflow-hidden py-0">
      <div className="grid lg:grid-cols-[minmax(0,1.06fr)_minmax(0,0.94fr)]">
        <div className="relative min-h-[220px] overflow-hidden bg-muted md:min-h-[280px] lg:min-h-full">
          {scene.coverImage && !isComingSoon ? (
            <>
              <img
                src={assetUrl(scene.coverImage)}
                alt={`${scene.nameZh}场景插画`}
                className="absolute inset-0 size-full object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#2f2822]/35 via-transparent to-transparent"
              />
            </>
          ) : (
            <div
              className="absolute inset-0 flex items-center justify-center"
              style={{
                background: `linear-gradient(140deg, ${visual.softColor}, #fff 55%, ${visual.tint})`,
              }}
            >
              <div
                aria-hidden="true"
                className="absolute inset-4 rounded-3xl border border-dashed"
                style={{ borderColor: visual.borderColor }}
              />
              <span
                className="relative flex size-24 items-center justify-center rounded-[2rem] shadow-card"
                style={{ backgroundColor: visual.softColor, color: visual.color }}
              >
                <SceneGlyph sceneId={scene.id} className="size-11" aria-hidden="true" />
              </span>
              <span className="absolute right-5 bottom-5 inline-flex items-center gap-1.5 rounded-full border border-white/70 bg-white/70 px-2.5 py-1 text-caption font-normal text-muted-foreground backdrop-blur-sm">
                <Sparkles className="size-3" aria-hidden="true" />
                场景插画准备中
              </span>
            </div>
          )}

          <Badge
            variant="secondary"
            className="absolute top-4 left-4 gap-1.5 shadow-xs backdrop-blur-sm"
          >
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full"
              style={{ backgroundColor: scene.themeColor ?? visual.color }}
            />
            {data.categoryName}
          </Badge>
        </div>

        <div className="flex flex-col gap-4 p-5 md:p-6">
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <SceneStatusBadge
                status={
                  isComingSoon
                    ? 'coming_soon'
                    : hasUnits
                      ? data.isCompleted
                        ? 'completed'
                        : data.completedUnits > 0 || data.inProgressUnits > 0
                          ? 'in_progress'
                          : 'not_started'
                      : 'preparing'
                }
              />
              <span className="text-caption font-normal text-muted-foreground">
                {scene.name} · {data.categoryName}
              </span>
            </div>
            <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
              <h1 className="text-[1.65rem] leading-tight font-semibold tracking-tight text-foreground md:text-h1">
                {scene.nameZh}
              </h1>
              <span className="text-body text-muted-foreground">{scene.name}</span>
            </div>
            <p className="text-body text-muted-foreground">{scene.description}</p>
          </div>

          {!isComingSoon && (
            <div className="flex flex-wrap items-stretch gap-2.5">
              <div className="flex items-center gap-2.5 rounded-2xl border border-border bg-muted/35 px-3.5 py-2.5">
                <BookOpen className="size-4 shrink-0 text-primary-hover" aria-hidden="true" />
                <div className="flex flex-col">
                  <span className="text-caption font-normal text-muted-foreground">关联词汇</span>
                  <span className="text-h4 tabular-nums text-foreground">{data.wordCount}</span>
                </div>
              </div>

              <div className="flex items-center gap-2.5 rounded-2xl border border-border bg-muted/35 px-3.5 py-2.5">
                <Layers className="size-4 shrink-0 text-primary-hover" aria-hidden="true" />
                <div className="flex flex-col">
                  <span className="text-caption font-normal text-muted-foreground">学习单元</span>
                  <span className="text-h4 tabular-nums text-foreground">
                    {hasUnits ? `${data.completedUnits}/${data.totalUnits}` : '精编中'}
                  </span>
                </div>
              </div>

              {hasUnits && (
                <div className="flex min-w-[168px] flex-1 items-center gap-3 rounded-2xl border border-border bg-card px-3.5 py-2.5">
                  <ProgressRing
                    value={data.progressPercent}
                    size={44}
                    strokeWidth={5}
                    variant={data.isCompleted ? 'success' : 'default'}
                    aria-label={`${scene.nameZh}学习进度`}
                  >
                    <span className="text-caption font-semibold tabular-nums text-foreground">
                      {data.progressPercent}%
                    </span>
                  </ProgressRing>
                  <div className="flex flex-col">
                    <span className="text-caption font-normal text-muted-foreground">场景进度</span>
                    <span className="text-small font-medium text-foreground">
                      {data.isCompleted
                        ? '全部单元已完成'
                        : `已完成 ${data.completedUnits} / ${data.totalUnits} 个单元`}
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}

          {hasUnits && ctaUnitId && (
            <div className="mt-auto flex flex-col gap-2 pt-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <Button asChild size="lg">
                  <Link to={`/scenarios/${scene.id}/units/${ctaUnitId}`}>
                    {ctaLabel}
                    <ArrowRight />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg">
                  <Link to={`/simulation/${scene.id}/${ctaUnitId}`}>
                    <MessageCircle aria-hidden="true" />
                    情景模拟
                  </Link>
                </Button>
                {data.isCompleted && (
                  <span className="text-caption font-normal text-muted-foreground">
                    {data.totalUnits} 个单元已全部完成，可随时进入任意单元复习。
                  </span>
                )}
              </div>
              {!data.isCompleted && (
                <p className="text-caption font-normal text-muted-foreground">
                  建议按顺序完成 {data.totalUnits} 个单元，也可以直接选择下方任意单元开始。
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </Card>
  )
}
