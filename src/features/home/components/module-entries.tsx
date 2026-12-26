import { ArrowUpRight, Bookmark, BookOpen, ChartColumn, Compass } from 'lucide-react'
import { Link } from 'react-router'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { SectionHeading } from './section-heading'

const moduleEntries = [
  {
    to: '/vocabulary/study',
    title: '词汇学习',
    english: 'Vocabulary',
    description: '按词书学习新词，查看音标、释义、例句与搭配。',
    icon: BookOpen,
    tone: 'bg-primary-soft text-primary-hover',
  },
  {
    to: '/scenarios',
    title: '场景地图',
    english: 'Scenarios',
    description: '在真实生活场景里学表达，并完成情景模拟。',
    icon: Compass,
    tone: 'bg-info-soft text-info',
  },
  {
    to: '/my-words',
    title: '我的单词本',
    english: 'My Words',
    description: '随时回顾收藏的单词与当前掌握情况。',
    icon: Bookmark,
    tone: 'bg-honey-soft text-honey-foreground',
  },
  {
    to: '/my-learning',
    title: '学习数据',
    english: 'My Learning',
    description: '查看累计掌握、有效学习时长与学习进度。',
    icon: ChartColumn,
    tone: 'bg-success-soft text-success',
  },
] as const

export function ModuleEntries() {
  return (
    <section className="flex flex-col gap-4">
      <SectionHeading title="学习模块" description="按今天的状态，选择想做的事。" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {moduleEntries.map((entry) => {
          const Icon = entry.icon
          return (
            <Card key={entry.to} variant="interactive" className="h-full gap-0 p-0">
              <Link
                to={entry.to}
                className="flex h-full flex-col gap-3 rounded-xl p-4 outline-none focus-visible:ring-3 focus-visible:ring-inset focus-visible:ring-ring/40 md:p-5"
              >
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={cn(
                      'flex size-10 shrink-0 items-center justify-center rounded-xl',
                      entry.tone,
                    )}
                  >
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <ArrowUpRight
                    className="size-4 text-muted-foreground transition-colors group-hover/card:text-primary-hover"
                    aria-hidden="true"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <h3 className="text-h4 text-foreground">{entry.title}</h3>
                    <span className="text-caption font-normal text-muted-foreground">
                      {entry.english}
                    </span>
                  </div>
                  <p className="text-small text-muted-foreground">{entry.description}</p>
                </div>
              </Link>
            </Card>
          )
        })}
      </div>
    </section>
  )
}
