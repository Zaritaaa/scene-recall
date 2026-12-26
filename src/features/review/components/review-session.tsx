import { useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ProgressBar } from '@/components/common/progress-bar'
import { ReviewQuestionCard } from '@/features/review/components/review-question-card'
import { submitReviewAnswer } from '@/services/review'
import type { ReviewQueueItem, ReviewSessionAnswer, ReviewSubmissionResult } from '@/types/review'

interface ReviewSessionProps {
  items: ReviewQueueItem[]
  onFinish: (answers: ReviewSessionAnswer[]) => void
  onExit: () => void
}

/** 一轮复习会话：题目顺序与选项在开始时固定，每答一题立即判分并保存 */
export function ReviewSession({ items, onFinish, onExit }: ReviewSessionProps) {
  const [index, setIndex] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<ReviewSubmissionResult | null>(null)
  const [answers, setAnswers] = useState<ReviewSessionAnswer[]>([])
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const current = items[index]
  if (!current) return null

  const isLast = index + 1 >= items.length
  const correctCountSoFar = answers.filter((answer) => answer.result.isCorrect).length

  function handleSelect(answer: string) {
    if (submitting || feedback) return
    setSelectedAnswer(answer)
    if (formError) setFormError(null)
  }

  async function handleSubmit() {
    if (!current || !selectedAnswer || feedback || submitting) return
    setSubmitting(true)
    setFormError(null)
    try {
      const result = await submitReviewAnswer(current.word.id, selectedAnswer)
      setFeedback(result)
      setAnswers((previous) => [...previous, { item: current, selectedAnswer, result }])
    } catch (error) {
      console.error('[review] 提交复习答案失败', error)
      const message = error instanceof Error ? error.message : ''
      setFormError(/[\u4e00-\u9fa5]/.test(message) ? message : '提交失败，请稍后再试一次。')
    } finally {
      setSubmitting(false)
    }
  }

  function handleNext() {
    if (!feedback) return
    if (isLast) {
      onFinish(answers)
      return
    }
    setIndex((value) => value + 1)
    setSelectedAnswer(null)
    setFeedback(null)
    setFormError(null)
  }

  return (
    <section className="flex flex-col gap-4" aria-label="复习答题">
      <div className="flex flex-col gap-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary" className="bg-primary-soft text-primary-hover">
              第 {index + 1} / {items.length} 个
            </Badge>
            <span className="text-caption font-normal tabular-nums text-muted-foreground">
              已答对 {correctCountSoFar} 个
            </span>
          </div>
          <Button type="button" variant="ghost" size="sm" onClick={onExit}>
            先到这里
          </Button>
        </div>
        <ProgressBar
          value={answers.length}
          max={items.length}
          showValue={false}
          variant="honey"
          aria-label={`复习进度：已完成 ${answers.length} / ${items.length}`}
        />
      </div>

      <ReviewQuestionCard
        key={current.word.id}
        item={current}
        index={index}
        total={items.length}
        selectedAnswer={selectedAnswer}
        feedback={feedback}
        submitting={submitting}
        formError={formError}
        correctCountSoFar={correctCountSoFar}
        isLast={isLast}
        onSelect={handleSelect}
        onSubmit={() => void handleSubmit()}
        onNext={handleNext}
      />

      <p className="text-center text-caption font-normal text-muted-foreground">
        每道题的作答都会立即保存；中途离开，已答的题目也会保留复习结果。
      </p>
    </section>
  )
}
