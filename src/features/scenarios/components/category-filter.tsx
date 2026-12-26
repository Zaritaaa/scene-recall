import { Layers } from 'lucide-react'
import { cn } from '@/lib/utils'
import { getCategoryVisual } from '@/features/scenarios/scene-visuals'
import type { SceneCategoryId } from '@/types/content'
import type { SceneMapRegion } from '@/types/scenario'

export type CategoryFilterValue = 'all' | SceneCategoryId

interface CategoryFilterProps {
  regions: SceneMapRegion[]
  active: CategoryFilterValue
  onChange: (value: CategoryFilterValue) => void
  className?: string
}

/** iOS 风格的分段筛选：横向滚动，当前项带白色浮起卡片与淡阴影 */
export function SceneCategoryFilter({ regions, active, onChange, className }: CategoryFilterProps) {
  const totalCount = regions.reduce((sum, region) => sum + region.nodes.length, 0)

  return (
    <div
      role="group"
      aria-label="按场景类别筛选"
      className={cn(
        'scrollbar-none flex items-center gap-1 overflow-x-auto rounded-2xl border border-border/80 bg-muted/75 p-1.5 backdrop-blur-xl',
        className,
      )}
    >
      <button
        type="button"
        onClick={() => onChange('all')}
        aria-pressed={active === 'all'}
        className={cn(
          'inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl px-3.5 text-small font-medium transition-all duration-200 ease-out focus-visible:ring-3 focus-visible:ring-ring/30 focus-visible:outline-none active:scale-[0.97]',
          active === 'all'
            ? 'bg-card text-foreground shadow-[0_1px_4px_rgba(63,47,32,0.14)] ring-1 ring-border/70'
            : 'text-muted-foreground hover:bg-card/55 hover:text-foreground',
        )}
      >
        <Layers className="size-3.5" aria-hidden="true" />
        全部
        <span className="text-caption font-normal tabular-nums opacity-65">{totalCount}</span>
      </button>

      {regions.map((region) => {
        const visual = getCategoryVisual(region.category.id)
        const isActive = active === region.category.id
        return (
          <button
            key={region.category.id}
            type="button"
            onClick={() => onChange(region.category.id)}
            aria-pressed={isActive}
            className={cn(
              'inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl px-3.5 text-small font-medium transition-all duration-200 ease-out focus-visible:ring-3 focus-visible:ring-ring/30 focus-visible:outline-none active:scale-[0.97]',
              isActive
                ? 'bg-card text-foreground shadow-[0_1px_4px_rgba(63,47,32,0.14)] ring-1 ring-border/70'
                : 'text-muted-foreground hover:bg-card/55 hover:text-foreground',
            )}
          >
            <span
              aria-hidden="true"
              className="size-2 rounded-full"
              style={{ backgroundColor: visual.color }}
            />
            {region.category.name}
            <span className="text-caption font-normal tabular-nums opacity-65">
              {region.nodes.length}
            </span>
          </button>
        )
      })}
    </div>
  )
}
