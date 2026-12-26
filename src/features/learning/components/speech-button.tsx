import { Volume2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface SpeechButtonProps {
  speaking: boolean
  onSpeak: () => void
  ariaLabel: string
  /** 传入时显示文字按钮；不传时作为纯图标按钮 */
  label?: string
  variant?: 'default' | 'secondary' | 'outline' | 'ghost'
  size?: 'xs' | 'sm' | 'default' | 'lg' | 'icon' | 'icon-xs' | 'icon-sm' | 'icon-lg'
  className?: string
}

/** 统一的发音按钮展示组件；朗读能力由所在步骤的 useSpeechSynthesis 驱动 */
export function SpeechButton({
  speaking,
  onSpeak,
  ariaLabel,
  label,
  variant = 'secondary',
  size = 'sm',
  className,
}: SpeechButtonProps) {
  const resolvedSize = size === 'default' && label === undefined ? 'icon-sm' : size
  return (
    <Button
      type="button"
      variant={variant}
      size={resolvedSize}
      onClick={onSpeak}
      aria-label={ariaLabel}
      aria-pressed={speaking}
      className={cn('shrink-0', className)}
    >
      <Volume2 className={cn(speaking && 'animate-pulse text-primary-hover')} aria-hidden="true" />
      {label && <span>{speaking ? '朗读中…' : label}</span>}
    </Button>
  )
}
