import { ArrowRight, BookOpen, Clock, LockKeyhole, Sparkles } from 'lucide-react'
import { Link } from 'react-router'
import { ProgressBar } from '@/components/common/progress-bar'
import { Badge } from '@/components/ui/badge'
import { getCategoryVisual } from '@/features/scenarios/scene-visuals'
import { cn } from '@/lib/utils'
import { SCENE_MAP_STATUS_LABELS } from '@/services/scenario'
import type { SceneMapNode } from '@/types/scenario'
import { SceneGlyph } from './scene-glyph'
import { SceneStatusBadge } from './scene-status-badge'

interface SceneNodeCardProps {
  node: SceneMapNode
  /** 用于入场错峰延迟 */
  index?: number
}

/** 地图上的单个场景节点：探索感卡片，展示状态、进度与关联词汇数 */
export function SceneNodeCard({ node, index = 0 }: SceneNodeCardProps) {
  const { scene } = node
  const visual = getCategoryVisual(node.categoryId)
  const isComingSoon = node.status === 'coming_soon'
  const isPreparing = node.status === 'preparing'

  const borderColor = node.isRecommended
    ? 'rgba(180, 94, 46, 0.52)'
    : node.status === 'completed'
      ? 'rgba(47, 127, 76, 0.32)'
      : isComingSoon
        ? 'rgba(217, 204, 188, 0.9)'
        : visual.borderColor

  const cardClassName = cn(
    'group relative flex h-full flex-col gap-3.5 rounded-2xl border p-4 text-left outline-none transition-[transform,box-shadow,border-color] duration-300 ease-out focus-visible:ring-3 focus-visible:ring-ring/35',
    'animate-sr-fade-up',
    isComingSoon
      ? 'border-dashed bg-card/70 shadow-none'
      : node.isRecommended
        ? 'bg-card shadow-card hover:-translate-y-1 hover:shadow-md active:scale-[0.985]'
        : 'bg-card/95 shadow-card hover:-translate-y-1 hover:border-border-strong hover:shadow-md active:scale-[0.985]',
  )

  const content = (
    <>
      <div className="flex items-start justify-between gap-2">
        <span
          className={cn(
            'relative flex size-11 shrink-0 items-center justify-center rounded-2xl transition-transform duration-300',
            !isComingSoon && 'group-hover:scale-[1.06]',
            node.isRecommended && 'animate-sr-glow',
          )}
          style={{
            backgroundColor: isComingSoon ? 'var(--muted)' : visual.softColor,
            color: isComingSoon ? 'var(--muted-foreground)' : visual.color,
          }}
          aria-hidden="true"
        >
          <SceneGlyph sceneId={scene.id} className="size-5" />
          {node.isRecommended && (
            <span className="absolute -top-1.5 -right-1.5 flex size-4 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-xs">
              <Sparkles className="size-2.5" />
            </span>
          )}
        </span>

        <div className="flex flex-wrap items-center justify-end gap-1.5">
          {node.isRecommended && (
            <Badge variant="default" className="bg-primary-soft text-primary-hover">
              推荐起点
            </Badge>
          )}
          <SceneStatusBadge status={node.status} />
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <h3 className="text-h3 text-foreground">{scene.nameZh}</h3>
          <span className="text-caption font-normal text-muted-foreground">{scene.name}</span>
        </div>
        <p className="line-clamp-2 min-h-10 text-small text-muted-foreground">
          {scene.description}
        </p>
      </div>

      {isComingSoon ? (
        <div className="mt-auto flex items-center justify-between gap-2 border-t border-dashed border-border pt-3 text-caption font-normal text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <LockKeyhole className="size-3.5" aria-hidden="true" />
            词汇与对话整理中
          </span>
          <span>暂未开放</span>
        </div>
      ) : isPreparing ? (
        <div className="mt-auto flex flex-col gap-2.5 pt-1">
          <div className="flex flex-wrap items-center justify-between gap-2 text-caption font-normal text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <BookOpen className="size-3.5" aria-hidden="true" />
              关联词汇 {node.wordCount}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-3.5" aria-hidden="true" />
              学习单元精编中
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 text-small font-medium text-primary-hover">
            <span>查看场景详情</span>
            <ArrowRight
              className="size-4 transition-transform duration-300 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </div>
        </div>
      ) : (
        <div className="mt-auto flex flex-col gap-2.5 pt-1">
          <div className="flex items-center justify-between gap-2 text-caption font-normal text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <BookOpen className="size-3.5" aria-hidden="true" />
              关联词汇 {node.wordCount}
            </span>
            <span className="tabular-nums">
              {node.completedUnits}/{node.totalUnits} 单元 · {node.progressPercent}%
            </span>
          </div>
          <ProgressBar
            value={node.progressPercent}
            showValue={false}
            size="sm"
            variant={
              node.status === 'completed' ? 'success' : node.isRecommended ? 'honey' : 'default'
            }
            aria-label={`${scene.nameZh}学习进度`}
          />
          <div
            className={cn(
              'flex items-center justify-between gap-2 text-small font-medium',
              node.status === 'completed' ? 'text-success' : 'text-primary-hover',
            )}
          >
            <span>
              {node.status === 'completed'
                ? '已完成，可随时复习'
                : node.status === 'in_progress'
                  ? `继续学习 · 已完成 ${node.completedUnits} 个单元`
                  : '进入场景查看单元'}
            </span>
            <ArrowRight
              className="size-4 transition-transform duration-300 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </div>
        </div>
      )}
    </>
  )

  const animationStyle = {
    borderColor,
    animationDelay: `${Math.min(index, 10) * 40}ms`,
  }

  if (node.isEnterable) {
    return (
      <Link
        to={`/scenarios/${scene.id}`}
        aria-label={`${scene.nameZh}（${scene.name}），${SCENE_MAP_STATUS_LABELS[node.status]}，查看场景详情`}
        className={cardClassName}
        style={animationStyle}
      >
        {content}
      </Link>
    )
  }

  return (
    <div
      role="group"
      aria-label={`${scene.nameZh}（${scene.name}），${SCENE_MAP_STATUS_LABELS[node.status]}`}
      aria-disabled="true"
      className={cardClassName}
      style={animationStyle}
    >
      {content}
    </div>
  )
}
