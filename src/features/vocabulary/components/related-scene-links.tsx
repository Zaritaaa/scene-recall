import { ArrowUpRight, MapPin } from 'lucide-react'
import { Link } from 'react-router'
import { cn } from '@/lib/utils'
import type { RelatedScene } from '@/types/vocabulary'

interface RelatedSceneLinksProps {
  scenes: readonly RelatedScene[]
  emptyText?: string
  className?: string
}

/** 关联场景入口：有自然关联时跳转场景详情，没有时明确展示“暂未关联场景” */
export function RelatedSceneLinks({
  scenes,
  emptyText = '暂未关联场景',
  className,
}: RelatedSceneLinksProps) {
  if (scenes.length === 0) {
    return (
      <span
        className={cn(
          'inline-flex items-center gap-1.5 text-small font-normal text-muted-foreground',
          className,
        )}
      >
        <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
        {emptyText}
      </span>
    )
  }

  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)}>
      {scenes.map((scene) => (
        <Link
          key={scene.id}
          to={`/scenarios/${scene.id}`}
          title={`前往场景：${scene.nameZh}`}
          className="group inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-2.5 py-1 text-caption font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-primary-soft/60 focus-visible:ring-3 focus-visible:ring-ring/30 focus-visible:outline-none"
        >
          <span
            aria-hidden="true"
            className="size-2 shrink-0 rounded-full"
            style={{ backgroundColor: scene.themeColor ?? 'var(--primary)' }}
          />
          <span>{scene.nameZh}</span>
          <span className="font-normal text-muted-foreground">{scene.name}</span>
          <ArrowUpRight
            className="size-3 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            aria-hidden="true"
          />
        </Link>
      ))}
    </div>
  )
}
