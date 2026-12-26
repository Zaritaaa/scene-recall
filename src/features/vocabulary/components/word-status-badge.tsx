import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { WORD_DISPLAY_STATUS_LABELS, type WordDisplayStatus } from '@/types/progress'

type StatusBadgeVariant = 'neutral' | 'info' | 'warning' | 'honey' | 'success'

const STATUS_VARIANTS: Record<WordDisplayStatus, StatusBadgeVariant> = {
  new: 'neutral',
  learning: 'info',
  due: 'warning',
  familiar: 'honey',
  mastered: 'success',
}

interface WordStatusBadgeProps {
  status: WordDisplayStatus
  className?: string
}

/** 单词五状态标签：未学习 / 学习中 / 待复习 / 基本掌握 / 已掌握 */
export function WordStatusBadge({ status, className }: WordStatusBadgeProps) {
  return (
    <Badge variant={STATUS_VARIANTS[status]} dot className={cn(className)}>
      {WORD_DISPLAY_STATUS_LABELS[status]}
    </Badge>
  )
}
