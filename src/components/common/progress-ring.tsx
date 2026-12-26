import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export type ProgressRingVariant = 'default' | 'honey' | 'success'

const strokeColors: Record<ProgressRingVariant, string> = {
  default: 'var(--primary)',
  honey: 'var(--honey)',
  success: 'var(--success)',
}

export interface ProgressRingProps {
  /** 0–100 */
  value: number
  size?: number
  strokeWidth?: number
  variant?: ProgressRingVariant
  /** 默认在中心显示百分比，可传入自定义内容（如大数字 + 小标签） */
  children?: ReactNode
  className?: string
  'aria-label'?: string
}

/** 环形进度：用于首页今日目标与学习数据概览 */
export function ProgressRing({
  value,
  size = 96,
  strokeWidth = 8,
  variant = 'default',
  children,
  className,
  'aria-label': ariaLabel,
}: ProgressRingProps) {
  const clamped = Math.min(100, Math.max(0, value))
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference * (1 - clamped / 100)

  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamped)}
      aria-label={ariaLabel}
      className={cn('relative inline-flex shrink-0 items-center justify-center', className)}
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
        aria-hidden="true"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--progress-track)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeColors[variant]}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-[stroke-dashoffset] duration-500 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        {children ?? <span className="text-h3 tabular-nums">{Math.round(clamped)}%</span>}
      </div>
    </div>
  )
}
