import { Link } from 'react-router'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import type { HomeSummary } from '@/types/home'

interface LearningPlanCardProps {
  summary: HomeSummary
  onEditDailyGoals: () => void
}

export function LearningPlanCard({ summary, onEditDailyGoals }: LearningPlanCardProps) {
  const wordbook = summary.activeWordbook

  return (
    <Card>
      <CardHeader>
        <CardTitle>我的学习计划</CardTitle>
        <CardDescription>学习目标决定推荐方向，每日目标可以按自己的节奏随时调整。</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3 lg:grid-cols-3">
        <div className="flex flex-col gap-1.5 rounded-lg bg-muted/60 p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-caption font-normal text-muted-foreground">学习目标</span>
            <Link
              to="/onboarding"
              className="rounded-sm text-caption text-primary-hover hover:underline focus-visible:ring-3 focus-visible:ring-ring/30 focus-visible:outline-none"
            >
              调整
            </Link>
          </div>
          <p className="text-h4 text-foreground">{summary.learningGoalLabel ?? '尚未设置'}</p>
          <p className="text-small text-muted-foreground">
            {summary.englishLevelLabel
              ? `英语水平 · ${summary.englishLevelLabel}`
              : '英语水平待设置'}
          </p>
        </div>

        <div className="flex flex-col gap-1.5 rounded-lg bg-muted/60 p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-caption font-normal text-muted-foreground">当前词书</span>
            <Link
              to="/vocabulary/wordbooks"
              className="rounded-sm text-caption text-primary-hover hover:underline focus-visible:ring-3 focus-visible:ring-ring/30 focus-visible:outline-none"
            >
              {wordbook ? '切换' : '去选择'}
            </Link>
          </div>
          {wordbook ? (
            <>
              <p className="text-h4 text-foreground">{wordbook.name}</p>
              <p className="text-small text-muted-foreground">
                {wordbook.totalWords > 0
                  ? `已学 ${wordbook.learnedWords} / ${wordbook.totalWords} 词 · 完成 ${Math.round(wordbook.completionRate)}%`
                  : wordbook.description}
              </p>
            </>
          ) : (
            <>
              <p className="text-h4 text-foreground">尚未选择词书</p>
              <p className="text-small text-muted-foreground">
                在词书管理中选择一本考试词书，开始积累核心词汇。
              </p>
            </>
          )}
        </div>

        <div className="flex flex-col gap-1.5 rounded-lg bg-muted/60 p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-caption font-normal text-muted-foreground">每日目标</span>
            <button
              type="button"
              onClick={onEditDailyGoals}
              className="cursor-pointer rounded-sm text-caption text-primary-hover hover:underline focus-visible:ring-3 focus-visible:ring-ring/30 focus-visible:outline-none"
            >
              修改
            </button>
          </div>
          <p className="text-h4 text-foreground">
            {summary.dailyNewWordGoal} 个新词 · {summary.dailyMinutesGoal} 分钟
          </p>
          <p className="text-small text-muted-foreground">新词目标和有效学习时长会分别统计。</p>
        </div>
      </CardContent>
    </Card>
  )
}
