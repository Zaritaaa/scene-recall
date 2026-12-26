import { getCategoryVisual } from '@/features/scenarios/scene-visuals'
import { SceneNodeCard } from './scene-node-card'
import type { SceneMapRegion as SceneMapRegionData } from '@/types/scenario'

interface SceneMapRegionProps {
  region: SceneMapRegionData
  regionIndex: number
}

/** 地图中的一个类别区域：类别视觉元素 + 轻量路线 + 错落的场景节点 */
export function SceneMapRegion({ region, regionIndex }: SceneMapRegionProps) {
  const visual = getCategoryVisual(region.category.id)
  const CategoryIcon = visual.icon

  return (
    <section
      aria-labelledby={`scene-region-${region.category.id}`}
      className="relative rounded-2xl border p-3 backdrop-blur-[2px] md:p-4"
      style={{
        borderColor: visual.borderColor,
        background: `linear-gradient(140deg, ${visual.tint}, rgba(255, 255, 255, 0.62) 62%)`,
      }}
    >
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className="flex size-8 shrink-0 items-center justify-center rounded-xl shadow-xs"
            style={{ backgroundColor: visual.softColor, color: visual.color }}
            aria-hidden="true"
          >
            <CategoryIcon className="size-4" />
          </span>
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <h2 id={`scene-region-${region.category.id}`} className="text-h4 text-foreground">
              {region.category.name}
            </h2>
            <span className="text-caption font-normal text-muted-foreground">
              {region.category.description ?? visual.motif}
            </span>
          </div>
        </div>
        <span className="rounded-full border border-white/70 bg-white/65 px-2.5 py-1 text-caption font-normal text-muted-foreground backdrop-blur-sm">
          {region.nodes.length} 个场景 · {region.availableCount} 个已开放
          {region.completedCount > 0 ? ` · ${region.completedCount} 个已完成` : ''}
        </span>
      </div>

      <div className="relative">
        {/* 桌面端：节点后方的蜿蜒虚线路线，增加地图探索感 */}
        <svg
          className="pointer-events-none absolute inset-0 hidden h-full w-full xl:block"
          viewBox="0 0 900 300"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M 110 88 C 240 88 300 176 450 176 S 650 148 790 112"
            fill="none"
            stroke={visual.color}
            strokeOpacity="0.32"
            strokeWidth="2"
            strokeLinecap="round"
            strokeDasharray="5 10"
            className="animate-sr-dash"
            vectorEffect="non-scaling-stroke"
          />
          <circle cx="110" cy="88" r="4" fill={visual.color} fillOpacity="0.55" />
          <circle cx="450" cy="176" r="4" fill={visual.color} fillOpacity="0.55" />
          <circle cx="790" cy="112" r="4" fill={visual.color} fillOpacity="0.55" />
        </svg>

        {/* 移动端：纵向虚线小径 */}
        <span
          aria-hidden="true"
          className="absolute top-6 bottom-6 left-[5px] w-px border-l-2 border-dashed xl:hidden"
          style={{ borderColor: visual.color, opacity: 0.3 }}
        />

        <div className="relative z-[1] grid gap-3.5 xl:grid-cols-3 xl:items-start xl:gap-4">
          {region.nodes.map((node, index) => (
            <div
              key={node.scene.id}
              className={[
                'relative pl-5 xl:pl-0',
                index === 1 ? 'xl:mt-9' : '',
                index === 2 ? 'xl:mt-2' : '',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              <span
                aria-hidden="true"
                className="absolute top-7 left-0 size-2.5 rounded-full border-2 bg-card shadow-xs xl:hidden"
                style={{ borderColor: visual.color }}
              />
              <SceneNodeCard node={node} index={regionIndex * 2 + index} />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
