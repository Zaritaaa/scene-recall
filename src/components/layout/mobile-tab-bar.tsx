import { NavLink } from 'react-router'
import { cn } from '@/lib/utils'
import { mobileNavItems } from './nav-items'

/** 移动端底部标签栏（5 个主入口） */
export function MobileTabBar() {
  return (
    <nav
      aria-label="底部导航"
      className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-border bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      {mobileNavItems.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          className={({ isActive }) =>
            cn(
              'flex flex-col items-center gap-0.5 pt-1.5 pb-1 text-caption transition-colors',
              isActive ? 'text-primary-hover' : 'text-muted-foreground',
            )
          }
        >
          {({ isActive }) => (
            <>
              <span
                className={cn(
                  'flex h-7 w-12 items-center justify-center rounded-full transition-colors',
                  isActive && 'bg-primary-soft',
                )}
              >
                <item.icon className="size-5" aria-hidden="true" />
              </span>
              {item.label}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  )
}
