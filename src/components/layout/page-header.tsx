import type { ReactNode } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router'
import { cn } from '@/lib/utils'

interface PageHeaderProps {
  title: string
  description?: ReactNode
  /** 返回链接地址（可选） */
  backTo?: string
  backLabel?: string
  /** 标题上方的小标签（如阶段 Badge） */
  eyebrow?: ReactNode
  /** 右侧操作区 */
  actions?: ReactNode
  className?: string
}

/** 页面页头：返回链接 + 标题 + 描述 + 右侧操作区，移动端自动换行 */
export function PageHeader({
  title,
  description,
  backTo,
  backLabel = '返回',
  eyebrow,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <div className={cn('flex flex-col gap-4', className)}>
      {backTo && (
        <Link
          to={backTo}
          className="inline-flex w-fit items-center gap-1.5 rounded-sm text-small font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/30 focus-visible:outline-none"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          {backLabel}
        </Link>
      )}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex min-w-0 flex-col gap-1.5">
          {eyebrow}
          <h1 className="text-[1.5rem] leading-8 font-semibold tracking-tight text-foreground md:text-h1">
            {title}
          </h1>
          {description && (
            <p className="max-w-2xl text-body text-muted-foreground">{description}</p>
          )}
        </div>
        {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </div>
  )
}
