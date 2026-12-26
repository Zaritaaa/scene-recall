import { ArrowRight, Sparkles } from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

interface NewUserGuideProps {
  onboardingCompleted: boolean
}

export function NewUserGuide({ onboardingCompleted }: NewUserGuideProps) {
  if (!onboardingCompleted) {
    return (
      <Card variant="highlight">
        <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Sparkles className="size-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-h4 text-foreground">先花 1 分钟，设置你的学习计划</p>
              <p className="mt-1 text-small text-muted-foreground">
                选择学习方向、英语水平和词书，首页会按你的选择展示学习目标和推荐内容。
              </p>
              <p className="mt-2 text-caption font-normal text-honey-foreground">
                ① 学习方向 → ② 英语水平 → ③ 词书
              </p>
            </div>
          </div>
          <Button
            asChild
            variant="outline"
            className="shrink-0 border-primary/35 bg-card text-primary-hover hover:bg-card/80"
          >
            <Link to="/onboarding">
              开始设置
              <ArrowRight />
            </Link>
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card variant="highlight">
      <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-card text-primary-hover">
            <Sparkles className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-h4 text-foreground">第一次学习，从这 3 步开始</p>
            <p className="mt-1 text-small text-muted-foreground">
              先学几个新词认识节奏，再去场景里试一试；每一点学习记录都会保存在当前浏览器。
            </p>
            <p className="mt-2 text-caption font-normal text-honey-foreground">
              开始单词学习 → 收藏想记住的词 → 去咖啡店场景练一练
            </p>
          </div>
        </div>
        <Button
          asChild
          variant="outline"
          className="shrink-0 border-primary/35 bg-card text-primary-hover hover:bg-card/80"
        >
          <Link to="/vocabulary/study">
            开始第一次学习
            <ArrowRight />
          </Link>
        </Button>
      </CardContent>
    </Card>
  )
}
