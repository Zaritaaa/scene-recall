import { useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowRight, Check, CheckCircle2, CircleX } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import type { SimulationRound } from '@/types/content'
import type { SimulationFeedback } from '@/types/simulation'

interface SimulationQuestionCardProps {
  round: SimulationRound
  roundIndex: number
  totalRounds: number
  feedback: SimulationFeedback | null
  submitting: boolean
  formError: string | null
  answeredCount: number
  correctCount: number
  onSubmit: (answer: string) => void
  onNext: () => void
  onClearError: () => void
}

/** 当前轮任务：选择题/填空题 → 提交 → 正误反馈与讲解 → 下一轮 */
export function SimulationQuestionCard({
  round,
  roundIndex,
  totalRounds,
  feedback,
  submitting,
  formError,
  answeredCount,
  correctCount,
  onSubmit,
  onNext,
  onClearError,
}: SimulationQuestionCardProps) {
  const [selectedOption, setSelectedOption] = useState<string | null>(null)
  const [fillValue, setFillValue] = useState('')
  const isChoice = round.question.kind === 'choice'

  function handleFillSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return
    onSubmit(fillValue)
  }

  return (
    <Card className="animate-sr-fade-up gap-0 py-0" style={{ animationDelay: '60ms' }}>
      <div className="flex flex-col gap-4 p-4 md:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary" className="bg-primary-soft text-primary-hover">
              第 {roundIndex + 1} / {totalRounds} 轮任务
            </Badge>
            <Badge variant={isChoice ? 'honey' : 'info'}>{isChoice ? '选择题' : '填空题'}</Badge>
          </div>
          <span className="text-caption font-normal tabular-nums text-muted-foreground">
            已完成 {answeredCount} / {totalRounds} 题 · 答对 {correctCount} 题
          </span>
        </div>

        <div className="flex flex-col gap-1.5">
          <p className="text-caption font-normal text-muted-foreground">
            根据上面第 {roundIndex + 1} 轮对话，完成下面的任务
          </p>
          <h3 className="text-h3 leading-6 text-foreground md:text-[1.0625rem]">
            {round.question.prompt}
          </h3>
        </div>

        {feedback ? (
          <div
            role="status"
            aria-live="polite"
            className={cn(
              'animate-sr-scale-in flex flex-col gap-3 rounded-2xl border p-4',
              feedback.isCorrect
                ? 'border-success/25 bg-success-soft/70'
                : 'border-destructive/20 bg-error-soft/60',
            )}
          >
            <div className="flex items-start gap-3">
              <span
                className={cn(
                  'flex size-9 shrink-0 items-center justify-center rounded-2xl text-white',
                  feedback.isCorrect ? 'bg-success' : 'bg-destructive',
                )}
                aria-hidden="true"
              >
                {feedback.isCorrect ? (
                  <CheckCircle2 className="size-5" />
                ) : (
                  <CircleX className="size-5" />
                )}
              </span>
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <p
                  className={cn(
                    'text-h4',
                    feedback.isCorrect ? 'text-success' : 'text-destructive',
                  )}
                >
                  {feedback.isCorrect ? '回答正确，很自然！' : '这次没答对，看看正确表达'}
                </p>
                <div className="flex flex-col gap-1 text-small text-foreground">
                  {feedback.isCorrect ? (
                    <p>你的答案：{feedback.answer}</p>
                  ) : (
                    <>
                      <p>
                        正确答案：
                        <span className="font-medium">{round.question.answer}</span>
                      </p>
                      <p>你的答案：{feedback.answer}</p>
                    </>
                  )}
                  {round.question.explanation && (
                    <p className="text-muted-foreground">{round.question.explanation}</p>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-2.5 border-t border-foreground/10 pt-3 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-caption font-normal tabular-nums text-muted-foreground">
                已完成 {answeredCount} / {totalRounds} 题 · 答对 {correctCount} 题
              </span>
              <Button type="button" onClick={onNext} className="w-full shrink-0 sm:w-auto">
                {feedback.completed ? '查看本次结果' : '继续下一轮对话'}
                <ArrowRight aria-hidden="true" />
              </Button>
            </div>
          </div>
        ) : isChoice ? (
          <fieldset className="flex flex-col gap-2.5" disabled={submitting}>
            <legend className="sr-only">{round.question.prompt}</legend>
            {(round.question.options ?? []).map((option, index) => {
              const selected = selectedOption === option
              return (
                <label
                  key={option}
                  className={cn(
                    'flex cursor-pointer items-center gap-3 rounded-2xl border p-3.5 transition-all duration-200 has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/30',
                    selected
                      ? 'border-primary bg-primary-soft/70 shadow-xs ring-1 ring-primary/25'
                      : 'border-border bg-card hover:border-primary/35 hover:bg-primary-soft/25',
                    submitting && 'cursor-not-allowed opacity-70',
                  )}
                >
                  <input
                    type="radio"
                    name={`simulation-${round.id}`}
                    value={option}
                    checked={selected}
                    onChange={() => {
                      setSelectedOption(option)
                      if (formError) onClearError()
                    }}
                    disabled={submitting}
                    className="sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className={cn(
                      'flex size-7 shrink-0 items-center justify-center rounded-lg text-caption font-semibold transition-colors',
                      selected
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-muted-foreground',
                    )}
                  >
                    {String.fromCharCode(65 + index)}
                  </span>
                  <span className="min-w-0 flex-1 text-body text-foreground">{option}</span>
                  {selected && (
                    <Check className="size-4 shrink-0 text-primary-hover" aria-hidden="true" />
                  )}
                </label>
              )
            })}
            {formError && (
              <p role="alert" className="text-small text-destructive">
                {formError}
              </p>
            )}
            <div className="flex justify-end pt-1">
              <Button
                type="button"
                onClick={() => onSubmit(selectedOption ?? '')}
                disabled={!selectedOption || submitting}
                loading={submitting}
                className="w-full sm:w-auto"
              >
                {!submitting && <Check aria-hidden="true" />}
                提交答案
              </Button>
            </div>
          </fieldset>
        ) : (
          <form onSubmit={handleFillSubmit} className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor={`simulation-fill-${round.id}`}
                className="text-small font-medium text-foreground"
              >
                你的答案
              </label>
              <Input
                id={`simulation-fill-${round.id}`}
                value={fillValue}
                onChange={(event) => {
                  setFillValue(event.target.value)
                  if (formError) onClearError()
                }}
                placeholder="在这里填写英文答案…"
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                disabled={submitting}
                aria-invalid={formError ? true : undefined}
                aria-describedby={`simulation-fill-hint-${round.id}`}
                className="h-12 text-body"
              />
              <p
                id={`simulation-fill-hint-${round.id}`}
                className="text-caption font-normal text-muted-foreground"
              >
                填写核心词即可，不区分大小写，忽略标点和多余空格。
              </p>
            </div>
            {formError && (
              <p role="alert" className="text-small text-destructive">
                {formError}
              </p>
            )}
            <div className="flex justify-end">
              <Button
                type="submit"
                disabled={!fillValue.trim() || submitting}
                loading={submitting}
                className="w-full sm:w-auto"
              >
                {!submitting && <Check aria-hidden="true" />}
                提交答案
              </Button>
            </div>
          </form>
        )}
      </div>
    </Card>
  )
}
