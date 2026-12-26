import type { FormEvent } from 'react'
import { ArrowRight, Check, CheckCircle2, CircleX, Clock } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { SpeechButton } from '@/features/learning/components/speech-button'
import { formatReviewTime } from '@/features/review/review-format'
import { useSpeechSynthesis } from '@/hooks/use-speech-synthesis'
import { toast } from '@/lib/toast'
import { cn } from '@/lib/utils'
import { formatReviewInterval } from '@/services/review'
import type { WordPhase } from '@/types/progress'
import type { ReviewQueueItem, ReviewSubmissionResult } from '@/types/review'

interface ReviewQuestionCardProps {
  item: ReviewQueueItem
  index: number
  total: number
  selectedAnswer: string | null
  feedback: ReviewSubmissionResult | null
  submitting: boolean
  formError: string | null
  correctCountSoFar: number
  isLast: boolean
  onSelect: (answer: string) => void
  onSubmit: () => void
  onNext: () => void
}

const PHASE_LABELS: Record<WordPhase, string> = {
  learning: '学习中',
  familiar: '基本掌握',
  mastered: '已掌握',
}

/** 一道复习题：看英文选中文释义 → 作答反馈 → 动态复习安排说明 */
export function ReviewQuestionCard({
  item,
  index,
  total,
  selectedAnswer,
  feedback,
  submitting,
  formError,
  correctCountSoFar,
  isLast,
  onSelect,
  onSubmit,
  onNext,
}: ReviewQuestionCardProps) {
  const { word } = item
  const { isSpeaking, speak, stop } = useSpeechSynthesis()
  const firstExample = word.examples[0]
  const locked = submitting || Boolean(feedback)
  const answeredOption = feedback?.selectedAnswer ?? selectedAnswer

  function handleSpeak() {
    const started = speak(word.text)
    if (!started) {
      toast.warning('当前浏览器不支持语音朗读', {
        description: '建议使用 Chrome 或 Edge 浏览器打开。',
      })
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!selectedAnswer || feedback || submitting) return
    stop()
    onSubmit()
  }

  function handleNext() {
    stop()
    onNext()
  }

  function getOptionStyle(option: string): string {
    if (feedback) {
      if (option === feedback.correctAnswer) {
        return 'border-success/50 bg-success-soft/70 ring-1 ring-success/20'
      }
      if (option === answeredOption) {
        return 'border-destructive/40 bg-error-soft/60 ring-1 ring-destructive/15'
      }
      return 'border-border bg-card/60 opacity-75'
    }
    if (selectedAnswer === option) {
      return 'border-primary bg-primary-soft/70 shadow-xs ring-1 ring-primary/25'
    }
    return 'border-border bg-card hover:border-primary/35 hover:bg-primary-soft/25'
  }

  function getLetterStyle(option: string): string {
    if (feedback) {
      if (option === feedback.correctAnswer) return 'bg-success text-white'
      if (option === answeredOption) return 'bg-destructive text-white'
      return 'bg-muted text-muted-foreground'
    }
    return selectedAnswer === option
      ? 'bg-primary text-primary-foreground'
      : 'bg-muted text-muted-foreground'
  }

  return (
    <Card className="animate-sr-fade-up gap-0 py-0">
      <div className="flex flex-col gap-5 p-4 md:p-6">
        <div className="flex flex-col items-center gap-2.5 py-2 text-center">
          <Badge variant="secondary" className="bg-primary-soft text-primary-hover">
            看英文，选出正确的中文释义
          </Badge>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <h2 className="text-[2rem] leading-tight font-semibold tracking-tight text-foreground md:text-[2.25rem]">
              {word.text}
            </h2>
            <SpeechButton
              speaking={isSpeaking}
              onSpeak={handleSpeak}
              ariaLabel={`朗读单词 ${word.text}`}
              label="听发音"
              variant="secondary"
              size="sm"
            />
          </div>
          <p className="text-small text-muted-foreground">{word.phonetic}</p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <fieldset className="flex flex-col gap-2.5" disabled={locked}>
            <legend className="sr-only">请选择 {word.text} 的正确中文释义</legend>
            {item.question.options.map((option, optionIndex) => {
              const isCorrectOption = feedback ? option === feedback.correctAnswer : false
              const isWrongOption = feedback ? option === answeredOption && !isCorrectOption : false
              const optionSelected = selectedAnswer === option
              return (
                <label
                  key={option}
                  className={cn(
                    'flex items-center gap-3 rounded-2xl border p-3.5 transition-all duration-200 has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/30',
                    locked ? 'cursor-default' : 'cursor-pointer',
                    getOptionStyle(option),
                    submitting && 'cursor-not-allowed opacity-70',
                  )}
                >
                  <input
                    type="radio"
                    name={`review-${word.id}`}
                    value={option}
                    checked={optionSelected}
                    onChange={() => onSelect(option)}
                    disabled={locked}
                    className="sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className={cn(
                      'flex size-7 shrink-0 items-center justify-center rounded-lg text-caption font-semibold transition-colors',
                      getLetterStyle(option),
                    )}
                  >
                    {String.fromCharCode(65 + optionIndex)}
                  </span>
                  <span className="min-w-0 flex-1 text-body text-foreground">{option}</span>
                  {feedback ? (
                    isCorrectOption ? (
                      <CheckCircle2 className="size-4.5 shrink-0 text-success" aria-hidden="true" />
                    ) : isWrongOption ? (
                      <CircleX className="size-4.5 shrink-0 text-destructive" aria-hidden="true" />
                    ) : null
                  ) : optionSelected ? (
                    <Check className="size-4 shrink-0 text-primary-hover" aria-hidden="true" />
                  ) : null}
                </label>
              )
            })}
          </fieldset>

          {!feedback && (
            <>
              {formError && (
                <p role="alert" className="text-small text-destructive">
                  {formError}
                </p>
              )}
              <div className="flex flex-col gap-2 pt-1 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-caption font-normal text-muted-foreground">
                  选择最符合单词含义的一项，提交后会立即显示结果和复习安排。
                </p>
                <Button
                  type="submit"
                  disabled={!selectedAnswer || submitting}
                  loading={submitting}
                  className="w-full shrink-0 sm:w-auto"
                >
                  {!submitting && <Check aria-hidden="true" />}
                  提交答案
                </Button>
              </div>
            </>
          )}
        </form>

        {feedback && (
          <div
            role="status"
            aria-live="polite"
            className={cn(
              'animate-sr-scale-in flex flex-col gap-3.5 rounded-2xl border p-4',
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
                  {feedback.isCorrect
                    ? '回答正确，记忆又加深了一点'
                    : '这次没答对，我们缩短间隔再巩固'}
                </p>
                {!feedback.isCorrect && (
                  <p className="text-small text-foreground">
                    正确答案：
                    <span className="font-medium">{feedback.correctAnswer}</span>
                  </p>
                )}
                <p className="text-small text-foreground">你的答案：{feedback.selectedAnswer}</p>
              </div>
            </div>

            <div className="flex flex-col gap-2.5 rounded-xl bg-card/75 p-3.5">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="text-small font-semibold text-foreground">{word.text}</span>
                <span className="text-caption font-normal text-muted-foreground">
                  {word.phonetic}
                </span>
              </div>

              <div className="flex flex-col gap-1">
                <span className="text-caption font-medium text-muted-foreground">全部释义</span>
                <ul className="flex flex-col gap-1">
                  {word.meanings.map((meaning) => (
                    <li
                      key={`${meaning.partOfSpeech}-${meaning.definition}`}
                      className="flex items-baseline gap-1.5 text-small text-foreground"
                    >
                      <span className="shrink-0 text-caption font-medium text-muted-foreground">
                        {meaning.partOfSpeech}
                      </span>
                      <span>{meaning.definition}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {firstExample && (
                <div className="flex flex-col gap-1">
                  <span className="text-caption font-medium text-muted-foreground">例句</span>
                  <p className="text-small text-foreground">{firstExample.en}</p>
                  <p className="text-caption font-normal text-muted-foreground">
                    {firstExample.zh}
                  </p>
                </div>
              )}

              {word.collocations.length > 0 && (
                <div className="flex flex-col gap-1.5">
                  <span className="text-caption font-medium text-muted-foreground">常用搭配</span>
                  <div className="flex flex-wrap gap-1.5">
                    {word.collocations.map((collocation) => (
                      <span
                        key={collocation}
                        className="rounded-full border border-border bg-card px-2.5 py-0.5 text-caption font-normal text-foreground"
                      >
                        {collocation}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="grid gap-2.5 rounded-xl border border-foreground/10 bg-card/65 p-3 sm:grid-cols-3">
              <div className="flex flex-col gap-0.5">
                <span className="inline-flex items-center gap-1 text-caption font-normal text-muted-foreground">
                  <Clock className="size-3" aria-hidden="true" />
                  当前状态
                </span>
                <span className="text-small font-medium text-foreground">
                  {PHASE_LABELS[feedback.progress.phase]} · 连续答对{' '}
                  {feedback.progress.consecutiveCorrect} 次
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-caption font-normal text-muted-foreground">下次复习</span>
                <span className="text-small font-medium text-foreground">
                  {formatReviewInterval(feedback.progress.intervalDays)}后
                </span>
                <span className="text-caption font-normal tabular-nums text-muted-foreground">
                  {formatReviewTime(feedback.progress.nextReviewAt)}
                </span>
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-caption font-normal text-muted-foreground">累计表现</span>
                <span className="text-small font-medium text-foreground">
                  答对 {feedback.progress.correctCount} 次 · 答错 {feedback.progress.wrongCount} 次
                </span>
                <span className="text-caption font-normal text-muted-foreground">
                  历史复习记录已保存，可在单词本查看
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-2.5 border-t border-foreground/10 pt-3 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-caption font-normal tabular-nums text-muted-foreground">
                已完成 {index + 1} / {total} 个 · 本轮答对 {correctCountSoFar} 个
              </span>
              <Button type="button" onClick={handleNext} className="w-full shrink-0 sm:w-auto">
                {isLast ? '查看本轮复习结果' : '下一个单词'}
                <ArrowRight aria-hidden="true" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </Card>
  )
}
