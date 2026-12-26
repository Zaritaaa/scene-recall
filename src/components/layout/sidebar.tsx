import { ShieldAlert } from 'lucide-react'
import { NavLink } from 'react-router'
import { cn } from '@/lib/utils'
import { Brand } from './brand'
import { navSections } from './nav-items'

/** 桌面端固定侧边栏（移动端隐藏，改用 Navbar + 底部标签栏） */
export function Sidebar() {
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-sidebar-border bg-sidebar md:flex">
      <div className="flex h-16 shrink-0 items-center px-5">
        <Brand />
      </div>

      <nav aria-label="主导航" className="flex flex-1 flex-col gap-6 overflow-y-auto px-3 py-4">
        {navSections.map((section) => (
          <div key={section.title} className="flex flex-col gap-1">
            <p className="px-3 pb-1.5 text-caption text-muted-foreground">{section.title}</p>
            {section.items.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/30',
                    isActive
                      ? 'bg-primary-soft text-primary-hover'
                      : 'text-muted-foreground hover:bg-sidebar-accent hover:text-foreground',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <item.icon
                      className={cn('size-4', isActive ? 'text-primary-hover' : 'opacity-80')}
                      aria-hidden="true"
                    />
                    {item.label}
                  </>
                )}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      <div className="shrink-0 border-t border-sidebar-border px-5 py-4 text-caption font-normal text-muted-foreground">
        <p className="flex items-center gap-1.5">
          <ShieldAlert className="size-3.5 shrink-0 text-honey-foreground" aria-hidden="true" />
          游客模式 · 记录保存在本机
        </p>
      </div>
    </aside>
  )
}
