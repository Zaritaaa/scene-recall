import type { ReactNode } from 'react'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'

export type ProgressBarSize = 'sm' | 'md' | 'lg'
export type ProgressBarVariant = 'default' | 'honey' | 'success'

const trackHeights: Record<ProgressBarSize, string> = {
  sm: 'h-1.5',
  md: 'h-2',
  lg: 'h-3',
}

const indicatorColors: Record<ProgressBarVariant, string> = {
  default: 'bg-primary',
  honey: 'bg-honey',
  success: 'bg-success',
}

export interface ProgressBarProps {
  /** 当前值；配合 max 按 value / max 计算百分比，默认 max 为 100 */
  value: number
  max?: number
  label?: ReactNode
  /** 右侧显示文本，如 "300 / 500"；未传时显示百分比 */
  valueText?: ReactNode
  showValue?: boolean
  size?: ProgressBarSize
  variant?: ProgressBarVariant
  className?: string
  'aria-label'?: string
}

/** 线性进度条：轨道 + 说明行；sm 6px / md 8px / lg 12px */
export function ProgressBar({
  value,
  max = 100,
  label,
  valueText,
  showValue = true,
  size = 'md',
  variant = 'default',
  className,
  'aria-label': ariaLabel,
}: ProgressBarProps) {
  const safeMax = max > 0 ? max : 100
  const percent = Math.min(100, Math.max(0, (value / safeMax) * 100))
  const showHeader = label !== undefined || showValue

  return (
    <div className={cn('flex w-full flex-col gap-2', className)}>
      {showHeader && (
        <div className="flex items-baseline justify-between gap-3">
          {label !== undefined && (
            <span className="text-small font-medium text-foreground">{label}</span>
          )}
          {showValue && (
            <span className="ml-auto shrink-0 text-small text-muted-foreground tabular-nums">
              {valueText ?? `${Math.round(percent)}%`}
            </span>
          )}
        </div>
      )}
      <Progress
        value={percent}
        className={trackHeights[size]}
        indicatorClassName={indicatorColors[variant]}
        aria-label={ariaLabel}
      />
    </div>
  )
}
