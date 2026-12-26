import {
  ArrowRight,
  BookOpen,
  Check,
  CircleX,
  Clock,
  Lightbulb,
  RotateCcw,
  Trophy,
} from 'lucide-react'
import { Link } from 'react-router'
import { ProgressRing } from '@/components/common/progress-ring'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { formatSimulationDateTime } from '@/features/simulation/simulation-format'
import { cn } from '@/lib/utils'
import { formatSimulationDuration } from '@/services/simulation'
import type { SimulationAttempt } from '@/types/progress'
import type { SimulationPageData } from '@/types/simulation'

interface SimulationResultProps {
  data: SimulationPageData
  attempt: SimulationAttempt
  onRetry: () => void
  retrying: boolean
}

/** 模拟结果：总分概览、作答回顾、涉及的学习单词与下一步操作 */
export function SimulationResult({ data, attempt, onRetry, retrying }: SimulationResultProps) {
  const { scene, unit, involvedWords, nextUnitId } = data
  const rounds = unit.simulation.rounds
  const accuracy = attempt.accuracy
  const ringVariant: 'default' | 'honey' | 'success' =
    accuracy >= 80 ? 'success' : accuracy >= 60 ? 'honey' : 'default'
  const answerByRoundId = new Map(attempt.answers.map((item) => [item.roundId, item]))
  const completedAt = attempt.completedAt ?? attempt.updatedAt
  const title = unit.titleZh ?? unit.title

  const headline =
    accuracy === 100
      ? '全部答对，整段交流很自然！'
      : accuracy >= 60
        ? '顺利完成这次情景模拟！'
        : '完成整段对话就是进步'

  return (
    <div className="flex flex-col gap-4">
      <Card className="animate-sr-scale-in gap-0 overflow-hidden py-0">
        <div className="flex flex-col gap-5 bg-gradient-to-br from-honey-soft/80 via-card to-primary-soft/50 p-4 md:p-6">
          <div className="flex flex-col items-center gap-4 text-center md:flex-row md:gap-6 md:text-left">
            <ProgressRing
              value={accuracy}
              size={128}
              strokeWidth={10}
              variant={ringVariant}
              aria-label={`本次模拟正确率 ${accuracy}%`}
            >
              <div className="flex flex-col items-center">
                <span className="text-[1.75rem] leading-8 font-semibold tabular-nums text-foreground">
                  {accuracy}%
                </span>
                <span className="text-caption font-normal text-muted-foreground">本次正确率</span>
              </div>
            </ProgressRing>

            <div className="flex min-w-0 flex-1 flex-col items-center gap-2 md:items-start">
              <div className="flex flex-wrap items-center justify-center gap-2 md:justify-start">
                <Badge variant="honey" dot>
                  情景模拟完成
                </Badge>
                <span className="text-caption font-normal text-muted-foreground">
                  {scene.nameZh} · 第 {data.unitIndex + 1} / {data.unitTotal} 个单元 · {title}
                </span>
              </div>
              <h2 className="text-h2 text-foreground">{headline}</h2>
              <p className="max-w-2xl text-small text-muted-foreground">
                你在「{unit.simulation.title}」中完成了 {attempt.totalQuestions}{' '}
                轮连续对话任务：答对 {attempt.correctCount} 题，答错 {attempt.wrongCount} 题，正确率{' '}
                {accuracy}%。本次作答已保存到本地记录。
              </p>
            </div>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="flex flex-col gap-1 rounded-2xl border border-white/70 bg-card/80 p-3.5 shadow-xs">
              <span className="text-caption font-normal text-muted-foreground">总题数</span>
              <span className="text-h3 tabular-nums text-foreground">
                {attempt.totalQuestions} 题
              </span>
            </div>
            <div className="flex flex-col gap-1 rounded-2xl border border-white/70 bg-card/80 p-3.5 shadow-xs">
              <span className="text-caption font-normal text-muted-foreground">答对</span>
              <span className="text-h3 tabular-nums text-success">{attempt.correctCount} 题</span>
            </div>
            <div className="flex flex-col gap-1 rounded-2xl border border-white/70 bg-card/80 p-3.5 shadow-xs">
              <span className="text-caption font-normal text-muted-foreground">答错</span>
              <span className="text-h3 tabular-nums text-destructive">{attempt.wrongCount} 题</span>
            </div>
            <div className="flex flex-col gap-1 rounded-2xl border border-white/70 bg-card/80 p-3.5 shadow-xs">
              <span className="text-caption font-normal text-muted-foreground">本次用时</span>
              <span className="text-h3 tabular-nums text-foreground">
                {formatSimulationDuration(attempt.durationSeconds)}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-caption font-normal text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-3.5" aria-hidden="true" />
              完成时间：{formatSimulationDateTime(completedAt)}
            </span>
            <span>题目、对话与反馈均来自精编内容，无需联网生成</span>
          </div>

          <div className="flex flex-col gap-2.5 border-t border-border/70 pt-4">
            <div className="flex flex-wrap items-center gap-2">
              {nextUnitId && (
                <Button asChild size="sm" className="shrink-0">
                  <Link to={`/simulation/${scene.id}/${nextUnitId}`}>
                    下一轮模拟
                    <ArrowRight aria-hidden="true" />
                  </Link>
                </Button>
              )}
              <Button
                type="button"
                variant={nextUnitId ? 'outline' : 'default'}
                size="sm"
                onClick={onRetry}
                loading={retrying}
                disabled={retrying}
                className="shrink-0"
              >
                {!retrying && <RotateCcw aria-hidden="true" />}
                再练一次
              </Button>
              <Button asChild variant="outline" size="sm" className="shrink-0">
                <Link to={`/scenarios/${scene.id}`}>返回场景详情</Link>
              </Button>
            </div>
            <p className="flex items-start gap-2 text-caption font-normal text-muted-foreground">
              <Lightbulb
                className="mt-0.5 size-3.5 shrink-0 text-honey-foreground"
                aria-hidden="true"
              />
              <span>
                {nextUnitId
                  ? '再练一次会开启新一轮情景模拟，已完成的历史成绩和当日模拟统计会保留；独立模拟不会改变单元学习进度和单词掌握状态。'
                  : `这已经是「${scene.nameZh}」最后一个模拟单元，可以再练一次，或返回场景详情查看其他单元。再练一次不会清空已完成的历史成绩。`}
              </span>
            </p>
          </div>
        </div>
      </Card>

      <Card className="animate-sr-fade-up gap-0 py-0" style={{ animationDelay: '70ms' }}>
        <div className="flex flex-col gap-3.5 p-4 md:p-5">
          <div className="flex flex-wrap items-center gap-2">
            <Trophy className="size-4 text-honey-foreground" aria-hidden="true" />
            <h3 className="text-h3 text-foreground">作答回顾</h3>
            <Badge variant="neutral">{rounds.length} 轮任务</Badge>
          </div>
          <ol className="flex flex-col gap-2.5">
            {rounds.map((round, index) => {
              const answer = answerByRoundId.get(round.id)
              const correct = answer?.isCorrect ?? false
              return (
                <li
                  key={round.id}
                  className="flex flex-col gap-1.5 rounded-2xl border border-border bg-muted/25 p-3.5"
                >
                  <div className="flex items-start gap-2.5">
                    <span
                      className={cn(
                        'mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-lg',
                        correct ? 'bg-success-soft text-success' : 'bg-error-soft text-destructive',
                      )}
                      aria-hidden="true"
                    >
                      {correct ? (
                        <Check className="size-3.5" strokeWidth={2.6} />
                      ) : (
                        <CircleX className="size-3.5" />
                      )}
                    </span>
                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      <p className="text-small font-medium text-foreground">
                        第 {index + 1} 轮 · {round.question.prompt}
                      </p>
                      <p className="text-caption font-normal text-muted-foreground">
                        你的答案：
                        <span className={correct ? 'text-success' : 'text-destructive'}>
                          {answer?.answer ?? '未作答'}
                        </span>
                        {!correct && (
                          <>
                            {' '}
                            · 正确答案：
                            <span className="font-medium text-foreground">
                              {round.question.answer}
                            </span>
                          </>
                        )}
                      </p>
                      {round.question.explanation && (
                        <p className="text-caption font-normal text-muted-foreground">
                          {round.question.explanation}
                        </p>
                      )}
                    </div>
                  </div>
                </li>
              )
            })}
          </ol>
        </div>
      </Card>

      {involvedWords.length > 0 && (
        <Card className="animate-sr-fade-up gap-0 py-0" style={{ animationDelay: '100ms' }}>
          <div className="flex flex-col gap-3.5 p-4 md:p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="flex items-start gap-2.5">
                <span
                  className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary-hover"
                  aria-hidden="true"
                >
                  <BookOpen className="size-4" />
                </span>
                <div className="flex min-w-0 flex-col gap-0.5">
                  <h3 className="text-h3 text-foreground">本次涉及的学习单词</h3>
                  <p className="text-small text-muted-foreground">
                    来自本次模拟题目的关联词汇，共 {involvedWords.length} 个。
                  </p>
                </div>
              </div>
              <Badge variant="honey">仅展示，不改变掌握状态</Badge>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2">
              {involvedWords.map((word) => (
                <div
                  key={word.id}
                  className="flex flex-col gap-1 rounded-2xl border border-border bg-muted/25 p-3.5"
                >
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <span className="text-body font-semibold text-foreground">{word.text}</span>
                    <span className="text-caption font-normal text-muted-foreground">
                      {word.phonetic}
                    </span>
                  </div>
                  <p className="text-small text-foreground">
                    {word.meanings.map((meaning) => meaning.definition).join('；')}
                  </p>
                </div>
              ))}
            </div>

            <p className="text-caption font-normal text-muted-foreground">
              独立情景模拟只记录这些单词的关联，不会自动修改单词掌握状态或复习时间；如需调整，可到单词学习或间隔复习中手动完成。
            </p>
          </div>
        </Card>
      )}
    </div>
  )
}
