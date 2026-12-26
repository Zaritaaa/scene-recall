import { Sparkles } from 'lucide-react'
import { NavLink } from 'react-router'
import { cn } from '@/lib/utils'

interface BrandProps {
  /** 隐藏副标语，用于高度紧凑的移动端顶栏 */
  compact?: boolean
  className?: string
}

export function Brand({ compact = false, className }: BrandProps) {
  return (
    <NavLink
      to="/"
      className={cn(
        'flex w-fit items-center gap-2.5 rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/30',
        className,
      )}
    >
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs">
        <Sparkles className="size-[18px]" aria-hidden="true" />
      </span>
      <span className="flex flex-col leading-tight">
        <span className="text-[15px] font-semibold tracking-tight text-foreground">
          SceneRecall
        </span>
        {!compact && (
          <span className="text-[11px] leading-4 tracking-wide text-muted-foreground">
            Live the Language
          </span>
        )}
      </span>
    </NavLink>
  )
}
