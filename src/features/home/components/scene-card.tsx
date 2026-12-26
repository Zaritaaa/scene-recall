import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { assetUrl } from '@/lib/asset-url'
import type { HomeScene } from '@/types/home'

export function SceneCard({ scene }: { scene: HomeScene }) {
  return (
    <Card variant="interactive" className="h-full gap-0 overflow-hidden p-0">
      <Link
        to={`/scenarios/${scene.id}`}
        aria-label={`进入${scene.nameZh}场景`}
        className="flex h-full flex-col outline-none focus-visible:ring-3 focus-visible:ring-inset focus-visible:ring-ring/40"
      >
        <div className="relative aspect-[3/2] w-full overflow-hidden bg-muted">
          {scene.coverImage ? (
            <img
              src={assetUrl(scene.coverImage)}
              alt={`${scene.nameZh}场景插画`}
              loading="lazy"
              decoding="async"
              className="size-full object-cover transition-transform duration-500 ease-out group-hover/card:scale-[1.03]"
            />
          ) : (
            <div className="flex size-full items-center justify-center text-caption text-muted-foreground">
              场景插画准备中
            </div>
          )}
          <Badge variant="secondary" className="absolute top-3 left-3 gap-1.5 shadow-xs">
            {scene.themeColor && (
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full"
                style={{ backgroundColor: scene.themeColor }}
              />
            )}
            {scene.categoryName}
          </Badge>
        </div>

        <div className="flex flex-1 flex-col gap-2 p-4 md:p-5">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <h3 className="text-h3 text-foreground">{scene.nameZh}</h3>
            <span className="text-small text-muted-foreground">{scene.name}</span>
          </div>
          <p className="line-clamp-2 text-small text-muted-foreground">{scene.description}</p>
          <span className="mt-auto inline-flex items-center gap-1.5 pt-2 text-small font-medium text-primary-hover">
            进入场景
            <ArrowRight
              className="size-4 transition-transform duration-200 group-hover/card:translate-x-0.5"
              aria-hidden="true"
            />
          </span>
        </div>
      </Link>
    </Card>
  )
}
