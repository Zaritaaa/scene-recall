import type { ReactNode } from 'react'
import { Bookmark, CloudOff, Inbox, RotateCcw, type LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

export type EmptyStatePreset = 'no-favorites' | 'no-due' | 'empty' | 'error'

const presets: Record<EmptyStatePreset, { icon: LucideIcon; title: string; description: string }> =
  {
    'no-favorites': {
      icon: Bookmark,
      title: '还没有收藏的单词',
      description: '学习时点击收藏，就能在这里随时回顾。',
    },
    'no-due': {
      icon: RotateCcw,
      title: '暂时没有待复习的单词',
      description: '新学的单词会在合适的时间出现在这里，先去学几个吧。',
    },
    empty: {
      icon: Inbox,
      title: '这里还是空的',
      description: '内容正在准备中，稍后再来看看。',
    },
    error: {
      icon: CloudOff,
      title: '加载出了点问题',
      description: '请刷新页面重试；如果仍然失败，可以稍后再来。',
    },
  }

export interface EmptyStateProps {
  preset?: EmptyStatePreset
  icon?: LucideIcon
  title?: string
  description?: string
  action?: ReactNode
  className?: string
}

/** 空状态：无收藏 / 无待复习 / 暂无内容 / 加载失败 四种预设 */
export function EmptyState({
  preset,
  icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  const base = preset ? presets[preset] : undefined
  const Icon = icon ?? base?.icon ?? Inbox
  const finalTitle = title ?? base?.title ?? '这里还是空的'
  const finalDescription = description ?? base?.description

  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-3 px-4 py-10 text-center',
        className,
      )}
    >
      <span className="flex size-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
        <Icon className="size-6" aria-hidden="true" />
      </span>
      <div className="flex flex-col items-center gap-1">
        <p className="text-h4 text-foreground">{finalTitle}</p>
        {finalDescription && (
          <p className="max-w-sm text-small text-muted-foreground">{finalDescription}</p>
        )}
      </div>
      {action && <div className="mt-1">{action}</div>}
    </div>
  )
}
