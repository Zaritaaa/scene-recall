import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'

export function NotFoundPage() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-16 text-center">
      <p className="text-5xl font-semibold tracking-tight">404</p>
      <h1 className="text-xl font-semibold">页面不存在</h1>
      <p className="text-sm text-muted-foreground">你访问的页面不存在，或对应内容尚未上线。</p>
      <Button asChild variant="outline" className="mt-2">
        <Link to="/">
          <ArrowLeft />
          返回首页
        </Link>
      </Button>
    </div>
  )
}
