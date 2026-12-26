import { ArrowLeft, Hammer } from 'lucide-react'
import { Link } from 'react-router'
import { PageHeader } from '@/components/layout/page-header'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

interface PhasePlaceholderProps {
  title: string
  description: string
  phase: string
}

/** 占位页：仅说明该模块计划在哪个阶段实现，不代表正式功能 */
export function PhasePlaceholder({ title, description, phase }: PhasePlaceholderProps) {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 py-4">
      <PageHeader
        eyebrow={<Badge variant="neutral">{phase}</Badge>}
        title={title}
        description={description}
      />
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Hammer className="size-4 text-muted-foreground" aria-hidden="true" />
            页面建设中
          </CardTitle>
          <CardDescription>该模块将在后续阶段实现，当前仅为占位页面。</CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild variant="outline" size="sm">
            <Link to="/">
              <ArrowLeft />
              返回首页
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
