import type { ReactNode } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router'
import { cn } from '@/lib/utils'
import { Brand } from './brand'

interface NavbarProps {
  /** 显示返回链接 */
  backTo?: string
  /** 页面标题；不传时显示品牌标识 */
  title?: string
  showBrand?: boolean
  /** 右侧操作区 */
  actions?: ReactNode
  className?: string
}

/** 移动端顶部导航栏：桌面端由 Sidebar 承担导航，不显示 */
export function Navbar({ backTo, title, showBrand = true, actions, className }: NavbarProps) {
  return (
    <header
      className={cn(
        'sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-border bg-background/90 px-4 backdrop-blur md:hidden',
        className,
      )}
    >
      {backTo && (
        <Link
          to={backTo}
          aria-label="返回"
          className="flex size-9 shrink-0 items-center justify-center rounded-md text-foreground transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/30 focus-visible:outline-none"
        >
          <ArrowLeft className="size-[18px]" aria-hidden="true" />
        </Link>
      )}

      {title ? (
        <span className="min-w-0 flex-1 truncate text-[15px] font-semibold text-foreground">
          {title}
        </span>
      ) : showBrand ? (
        <div className="flex min-w-0 flex-1 items-center">
          <Brand compact />
        </div>
      ) : (
        <div className="flex-1" />
      )}

      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </header>
  )
}
