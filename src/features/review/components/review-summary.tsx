import { ArrowRight, CheckCircle2, Clock, RotateCcw } from 'lucide-react'
import { Link } from 'react-router'
import { ProgressRing } from '@/components/common/progress-ring'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { formatReviewTime } from '@/features/review/review-format'
import { formatReviewInterval } from '@/services/review'
import type { ReviewOverview, ReviewSessionAnswer } from '@/types/review'

interface ReviewSummaryProps {
  answers: ReviewSessionAnswer[]
  overview: ReviewOverview
  onContinue: (() => void) | null
  onDone: () => void
}

/** 复习结果：本轮正确率、答错单词回顾与下一批复习安排 */
export function ReviewSummary({ answers, overview, onContinue, onDone }: ReviewSummaryProps) {
  const total = answers.length
  const correctCount = answers.filter((answer) => answer.result.isCorrect).length
  const wrongAnswers = answers.filter((answer) => !answer.result.isCorrect)
  const wrongCount = wrongAnswers.length
  const accuracy = total > 0 ? Math.round((correctCount / total) * 100) : 0
  const ringVariant: 'default' | 'honey' | 'success' =
    accuracy >= 80 ? 'success' : accuracy >= 60 ? 'honey' : 'default'

  const title =
    wrongCount === 0
      ? '这一轮全部答对，记忆更牢了！'
      : accuracy >= 60
        ? '这一轮复习完成了'
        : '没关系，答错的单词会更早回来'

  return (
    <div className="flex flex-col gap-4">
      <Card className="animate-sr-scale-in gap-0 overflow-hidden py-0">
        <div className="flex flex-col gap-5 bg-gradient-to-br from-honey-soft/80 via-card to-primary-soft/50 p-4 md:p-6">
          <div className="flex flex-col items-center gap-4 text-center md:flex-row md:gap-6 md:text-left">
            <ProgressRing
              value={accuracy}
              size={124}
              strokeWidth={10}
              variant={ringVariant}
              aria-label={`本轮复习正确率 ${accuracy}%`}
            >
              <div className="flex flex-col items-center">
                <span className="text-[1.75rem] leading-8 font-semibold tabular-nums text-foreground">
                  {accuracy}%
                </span>
                <span className="text-caption font-normal text-muted-foreground">本轮正确率</span>
              </div>
            </ProgressRing>

            <div className="flex min-w-0 flex-1 flex-col items-center gap-2 md:items-start">
              <Badge variant="honey" dot>
                本轮复习完成
              </Badge>
              <h2 className="text-h2 text-foreground">{title}</h2>
              <p className="max-w-xl text-small text-muted-foreground">
                本轮共复习 {total} 个单词，答对 {correctCount} 个，答错 {wrongCount}{' '}
                个。每道题的结果都已保存，并按你的表现重新计算了下次复习时间。
              </p>
              <div className="mt-1 flex flex-wrap justify-center gap-2 md:justify-start">
                <span className="rounded-full bg-card px-3 py-1 text-caption font-medium text-foreground shadow-xs">
                  复习 {total} 个
                </span>
                <span className="rounded-full bg-card px-3 py-1 text-caption font-medium text-foreground shadow-xs">
                  答对 {correctCount} 个
                </span>
                <span className="rounded-full bg-card px-3 py-1 text-caption font-medium text-foreground shadow-xs">
                  答错 {wrongCount} 个
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3 border-t border-border/70 pt-4">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <p className="flex items-start gap-2 text-caption font-normal text-muted-foreground">
                <Clock
                  className="mt-0.5 size-3.5 shrink-0 text-honey-foreground"
                  aria-hidden="true"
                />
                {overview.dueItems.length > 0
                  ? `当前还有 ${overview.dueItems.length} 个到期单词，可以继续复习。`
                  : `下一批复习：${
                      overview.nextReviewAt
                        ? formatReviewTime(overview.nextReviewAt)
                        : '暂无新的安排'
                    }，到期后会自动出现在待复习队列里。`}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                {onContinue ? (
                  <Button type="button" size="sm" onClick={onContinue} className="shrink-0">
                    继续复习剩余 {overview.dueItems.length} 个
                    <ArrowRight aria-hidden="true" />
                  </Button>
                ) : (
                  <Button asChild size="sm" className="shrink-0">
                    <Link to="/vocabulary/study">
                      继续学单词
                      <ArrowRight aria-hidden="true" />
                    </Link>
                  </Button>
                )}
                {onContinue && (
                  <Button asChild variant="outline" size="sm" className="shrink-0">
                    <Link to="/vocabulary/study">继续学单词</Link>
                  </Button>
                )}
                <Button asChild variant="outline" size="sm" className="shrink-0">
                  <Link to="/my-words">我的单词本</Link>
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={onDone}
                  className="shrink-0"
                >
                  返回复习首页
                </Button>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {wrongAnswers.length > 0 ? (
        <Card className="animate-sr-fade-up gap-0 py-0" style={{ animationDelay: '70ms' }}>
          <div className="flex flex-col gap-3.5 p-4 md:p-5">
            <div className="flex flex-wrap items-center gap-2">
              <RotateCcw className="size-4 text-destructive" aria-hidden="true" />
              <h3 className="text-h3 text-foreground">需要再巩固的单词</h3>
              <Badge variant="error">{wrongCount} 个</Badge>
            </div>
            <p className="text-small text-muted-foreground">
              这些单词已回到“学习中”并缩短了复习间隔，下次到期时会优先提醒你复习。
            </p>
            <ol className="flex flex-col gap-2.5">
              {wrongAnswers.map(({ item, selectedAnswer, result }) => {
                const progress = result.progress
                return (
                  <li
                    key={item.word.id}
                    className="flex flex-col gap-2 rounded-2xl border border-border bg-muted/25 p-3.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
                        <span className="text-body font-semibold text-foreground">
                          {item.word.text}
                        </span>
                        <span className="text-caption font-normal text-muted-foreground">
                          {item.word.phonetic}
                        </span>
                      </div>
                      <span className="rounded-full bg-card px-2.5 py-0.5 text-caption font-normal text-muted-foreground shadow-xs">
                        连续答对 {progress.consecutiveCorrect} 次
                      </span>
                    </div>
                    <div className="grid gap-1 text-small sm:grid-cols-2">
                      <p className="text-foreground">
                        <span className="text-destructive">你的答案：</span>
                        {selectedAnswer}
                      </p>
                      <p className="text-foreground">
                        <span className="text-success">正确答案：</span>
                        {result.correctAnswer}
                      </p>
                    </div>
                    <p className="text-caption font-normal text-muted-foreground">
                      下次复习：{formatReviewInterval(progress.intervalDays)}后（
                      {formatReviewTime(progress.nextReviewAt)}）
                    </p>
                  </li>
                )
              })}
            </ol>
          </div>
        </Card>
      ) : (
        <Card className="animate-sr-fade-up gap-0 border-success/25 bg-success-soft/40 py-0">
          <div className="flex items-center gap-3 p-4 md:p-5">
            <span
              className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-success text-white"
              aria-hidden="true"
            >
              <CheckCircle2 className="size-5" />
            </span>
            <div className="flex min-w-0 flex-col gap-0.5">
              <p className="text-h4 text-foreground">本轮没有答错的单词</p>
              <p className="text-small text-muted-foreground">
                继续保持！下一次到期时再来巩固，记忆会更牢。
              </p>
            </div>
          </div>
        </Card>
      )}
    </div>
  )
}
