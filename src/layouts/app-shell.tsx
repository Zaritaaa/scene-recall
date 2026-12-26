import { Outlet } from 'react-router'
import { MobileTabBar } from '@/components/layout/mobile-tab-bar'
import { Navbar } from '@/components/layout/navbar'
import { Sidebar } from '@/components/layout/sidebar'

export function AppShell() {
  return (
    <div className="min-h-dvh bg-background">
      <Sidebar />

      <div className="flex min-h-dvh flex-col md:pl-64">
        <Navbar />
        <main className="flex-1 px-4 pt-5 pb-28 md:px-8 md:pt-8 md:pb-12">
          <div className="mx-auto w-full max-w-[1120px]">
            <Outlet />
          </div>
        </main>
      </div>

      <MobileTabBar />
    </div>
  )
}
