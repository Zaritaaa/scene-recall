import { LoaderCircle } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

const spinnerSizes = {
  sm: 'size-4',
  md: 'size-6',
  lg: 'size-8',
} as const

export type SpinnerSize = keyof typeof spinnerSizes

export function Spinner({ size = 'md', className }: { size?: SpinnerSize; className?: string }) {
  return (
    <LoaderCircle
      aria-hidden="true"
      className={cn('animate-spin text-primary', spinnerSizes[size], className)}
    />
  )
}

/** 整页 / 区块加载占位 */
export function PageLoading({
  label = '加载中…',
  className,
}: {
  label?: string
  className?: string
}) {
  return (
    <div
      role="status"
      className={cn(
        'flex flex-col items-center justify-center gap-3 py-20 text-small text-muted-foreground',
        className,
      )}
    >
      <Spinner size="lg" />
      <span>{label}</span>
    </div>
  )
}

/** 骨架屏：文本行 */
export function SkeletonText({ lines = 2, className }: { lines?: number; className?: string }) {
  return (
    <div className={cn('flex w-full flex-col gap-2', className)} aria-hidden="true">
      {Array.from({ length: lines }).map((_, index) => (
        <Skeleton
          key={index}
          className={cn('h-4', lines > 1 && index === lines - 1 ? 'w-2/3' : 'w-full')}
        />
      ))}
    </div>
  )
}

/** 骨架屏：卡片 */
export function SkeletonCard({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'flex flex-col gap-4 rounded-xl border border-border bg-card p-5 shadow-card',
        className,
      )}
      aria-hidden="true"
    >
      <div className="flex items-center gap-3">
        <Skeleton className="size-10 rounded-full" />
        <div className="flex flex-1 flex-col gap-2">
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="h-3 w-1/2" />
        </div>
      </div>
      <SkeletonText lines={2} />
      <Skeleton className="h-2 w-full rounded-full" />
    </div>
  )
}
