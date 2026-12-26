import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowRight, Clock, RotateCcw, Target } from 'lucide-react'
import { Modal } from '@/components/common/modal'
import { ProgressBar } from '@/components/common/progress-bar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { SimulationQuestionCard } from '@/features/simulation/components/simulation-question-card'
import { SimulationTimeline } from '@/features/simulation/components/simulation-timeline'
import { useSpeechSynthesis } from '@/hooks/use-speech-synthesis'
import { toast } from '@/lib/toast'
import {
  formatSimulationClock,
  persistSimulationDuration,
  submitSimulationRound,
} from '@/services/simulation'
import type { SimulationAttempt } from '@/types/progress'
import type { SimulationFeedback, SimulationPageData } from '@/types/simulation'

interface SimulationSessionProps {
  data: SimulationPageData
  attempt: SimulationAttempt
  onAttemptChange: (attempt: SimulationAttempt) => void
  onComplete: (attempt: SimulationAttempt) => void
  onRestart: () => Promise<SimulationAttempt | null>
}

/** 模拟进行中：场景上下文 + 连续对话时间线 + 当前轮任务 + 可见期间计时 */
export function SimulationSession({
  data,
  attempt,
  onAttemptChange,
  onComplete,
  onRestart,
}: SimulationSessionProps) {
  const { unit } = data
  const rounds = unit.simulation.rounds
  const attemptId = attempt.id

  const [currentAttempt, setCurrentAttempt] = useState<SimulationAttempt>(attempt)
  const [feedback, setFeedback] = useState<SimulationFeedback | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [activeAudioKey, setActiveAudioKey] = useState<string | null>(null)
  const [restartOpen, setRestartOpen] = useState(false)
  const [restartPending, setRestartPending] = useState(false)
  const { isSpeaking, speak, stop } = useSpeechSynthesis()

  const isTimerActive = currentAttempt.status === 'in_progress'
  const accumulatedMsRef = useRef(currentAttempt.durationSeconds * 1000)
  const segmentStartMsRef = useRef<number | null>(null)
  const [elapsedSeconds, setElapsedSeconds] = useState(currentAttempt.durationSeconds)

  useEffect(() => {
    if (!isTimerActive) return
    const update = () => {
      const running =
        segmentStartMsRef.current !== null ? Date.now() - segmentStartMsRef.current : 0
      setElapsedSeconds(Math.floor((accumulatedMsRef.current + running) / 1000))
    }
    update()
    const timer = window.setInterval(update, 1000)
    return () => window.clearInterval(timer)
  }, [isTimerActive])

  // 只在页面可见时计时：切到后台立即暂停并保存已累计用时，离开页面时同样保存
  useEffect(() => {
    if (!isTimerActive || attemptId === undefined) return
    if (document.visibilityState === 'visible' && segmentStartMsRef.current === null) {
      segmentStartMsRef.current = Date.now()
    }

    const persist = (seconds: number) => {
      void persistSimulationDuration(attemptId, seconds).catch((error) => {
        console.error('[simulation] 保存模拟用时失败', error)
      })
    }

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        if (segmentStartMsRef.current !== null) {
          accumulatedMsRef.current += Date.now() - segmentStartMsRef.current
          segmentStartMsRef.current = null
        }
        const total = Math.floor(accumulatedMsRef.current / 1000)
        setElapsedSeconds(total)
        persist(total)
      } else if (segmentStartMsRef.current === null) {
        segmentStartMsRef.current = Date.now()
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      if (segmentStartMsRef.current !== null) {
        accumulatedMsRef.current += Date.now() - segmentStartMsRef.current
        segmentStartMsRef.current = null
      }
      persist(Math.floor(accumulatedMsRef.current / 1000))
    }
  }, [isTimerActive, attemptId])

  const answerByRoundId = useMemo(
    () => new Map(currentAttempt.answers.map((item) => [item.roundId, item])),
    [currentAttempt.answers],
  )
  const firstUnansweredIndex = rounds.findIndex((round) => !answerByRoundId.has(round.id))
  const feedbackRoundIndex = feedback
    ? rounds.findIndex((round) => round.id === feedback.roundId)
    : -1
  const currentRoundIndex = feedback ? feedbackRoundIndex : firstUnansweredIndex
  const currentRound = currentRoundIndex >= 0 ? (rounds[currentRoundIndex] ?? null) : null
  const visibleRoundCount = currentRoundIndex >= 0 ? currentRoundIndex + 1 : rounds.length
  const answeredCount = currentAttempt.answers.length
  const correctCount = currentAttempt.correctCount

  function getElapsedSeconds(): number {
    const running = segmentStartMsRef.current !== null ? Date.now() - segmentStartMsRef.current : 0
    return Math.floor((accumulatedMsRef.current + running) / 1000)
  }

  function handleSpeak(key: string, text: string) {
    const started = speak(text)
    if (!started) {
      setActiveAudioKey(null)
      toast.warning('当前浏览器不支持语音朗读', {
        description: '建议使用 Chrome 或 Edge 浏览器打开。',
      })
      return
    }
    setActiveAudioKey(key)
  }

  async function handleSubmit(answer: string) {
    if (!currentRound || submitting || feedback) return
    const trimmed = answer.trim()
    if (!trimmed) {
      setFormError(
        currentRound.question.kind === 'choice' ? '请先选择一个答案。' : '请先填写你的答案。',
      )
      return
    }
    if (attemptId === undefined) {
      setFormError('模拟记录异常，请重新开始。')
      return
    }

    const activeDuration = getElapsedSeconds()
    setSubmitting(true)
    setFormError(null)
    stop()
    setActiveAudioKey(null)
    try {
      const outcome = await submitSimulationRound({
        sceneId: data.scene.id,
        unitId: unit.id,
        attemptId,
        roundId: currentRound.id,
        answer: trimmed,
        activeDurationSeconds: activeDuration,
      })
      accumulatedMsRef.current = outcome.attempt.durationSeconds * 1000
      segmentStartMsRef.current =
        outcome.attempt.status === 'in_progress' && document.visibilityState === 'visible'
          ? Date.now()
          : null
      setElapsedSeconds(outcome.attempt.durationSeconds)
      setCurrentAttempt(outcome.attempt)
      onAttemptChange(outcome.attempt)
      setFeedback({
        roundId: currentRound.id,
        answer: trimmed,
        isCorrect: outcome.isCorrect,
        completed: outcome.completed,
      })
    } catch (error) {
      console.error('[simulation] 提交模拟答案失败', error)
      const message = error instanceof Error ? error.message : ''
      setFormError(/[\u4e00-\u9fa5]/.test(message) ? message : '答案提交失败，请稍后再试一次。')
    } finally {
      setSubmitting(false)
    }
  }

  function handleNextRound() {
    if (!feedback) return
    stop()
    setActiveAudioKey(null)
    if (feedback.completed) {
      onComplete(currentAttempt)
      return
    }
    setFeedback(null)
    setFormError(null)
  }

  async function handleConfirmRestart() {
    if (restartPending) return
    setRestartPending(true)
    stop()
    setActiveAudioKey(null)
    try {
      const nextAttempt = await onRestart()
      if (nextAttempt) setRestartOpen(false)
    } finally {
      setRestartPending(false)
    }
  }

  return (
    <section className="flex flex-col gap-4" aria-label="情景模拟进行中">
      <Card className="animate-sr-fade-up gap-0 py-0">
        <div className="flex flex-col gap-3 p-4 md:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="honey" dot>
                {currentAttempt.status === 'completed' ? '本轮作答完成' : '情景模拟进行中'}
              </Badge>
              <Badge variant="secondary" className="bg-primary-soft text-primary-hover">
                第 {Math.max(currentRoundIndex + 1, 1)} / {rounds.length} 轮
              </Badge>
              <span className="inline-flex items-center gap-1.5 text-caption font-normal tabular-nums text-muted-foreground">
                <Clock className="size-3.5" aria-hidden="true" />
                已用时 {formatSimulationClock(elapsedSeconds)}
              </span>
              <span className="hidden text-caption font-normal text-muted-foreground sm:inline">
                · 页面切到后台时自动暂停计时
              </span>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setRestartOpen(true)}
              disabled={submitting}
            >
              <RotateCcw aria-hidden="true" />
              重新开始
            </Button>
          </div>

          <ProgressBar
            value={answeredCount}
            max={rounds.length}
            showValue={false}
            variant="honey"
            aria-label={`模拟进度：已完成 ${answeredCount} / ${rounds.length} 题`}
          />

          <div className="flex flex-wrap items-center justify-between gap-2 text-caption font-normal text-muted-foreground">
            <span>对话会随着作答逐轮展开，前面的对话和作答结果会一直保留在时间线里。</span>
            <span className="tabular-nums">
              已完成 {answeredCount} / {rounds.length} 题 · 答对 {correctCount} 题
            </span>
          </div>
        </div>
      </Card>

      <Card className="gap-0 py-0">
        <div className="flex flex-col gap-3 p-4 md:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex min-w-0 items-start gap-3">
              <span
                className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary-hover"
                aria-hidden="true"
              >
                <Target className="size-4" />
              </span>
              <div className="flex min-w-0 flex-col gap-0.5">
                <h2 className="text-h4 text-foreground">
                  {unit.titleZh ?? unit.title} · {unit.simulation.title}
                </h2>
                <p className="text-small text-muted-foreground">{unit.intro.background}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {unit.intro.roles.map((role) => (
                <span
                  key={role.name}
                  className="inline-flex items-baseline gap-1.5 rounded-full border border-border bg-muted/40 px-2.5 py-1"
                >
                  <span className="text-caption font-medium text-foreground">{role.name}</span>
                  <span className="text-caption font-normal text-muted-foreground">
                    {role.identity}
                  </span>
                </span>
              ))}
            </div>
          </div>
          <p className="flex items-start gap-2 rounded-xl bg-muted/30 px-3 py-2 text-caption font-normal text-muted-foreground">
            <Target className="mt-0.5 size-3.5 shrink-0 text-primary-hover" aria-hidden="true" />
            <span>
              <span className="font-medium text-foreground">学习目标：</span>
              {unit.intro.objective}
            </span>
          </p>
        </div>
      </Card>

      <SimulationTimeline
        unit={unit}
        visibleRoundCount={visibleRoundCount}
        currentRoundIndex={currentRoundIndex}
        feedbackRoundId={feedback?.roundId ?? null}
        answerByRoundId={answerByRoundId}
        activeAudioKey={activeAudioKey}
        isSpeaking={isSpeaking}
        onSpeak={handleSpeak}
      />

      {currentRound ? (
        <SimulationQuestionCard
          key={currentRound.id}
          round={currentRound}
          roundIndex={currentRoundIndex}
          totalRounds={rounds.length}
          feedback={feedback}
          submitting={submitting}
          formError={formError}
          answeredCount={answeredCount}
          correctCount={correctCount}
          onSubmit={(answer) => void handleSubmit(answer)}
          onNext={handleNextRound}
          onClearError={() => setFormError(null)}
        />
      ) : (
        <Card variant="dashed">
          <div className="flex flex-col items-center gap-3 px-4 py-8 text-center">
            <p className="text-small text-muted-foreground">本次模拟的题目已经全部作答完成。</p>
            <Button type="button" onClick={() => onComplete(currentAttempt)}>
              查看本次结果
              <ArrowRight aria-hidden="true" />
            </Button>
          </div>
        </Card>
      )}

      <Modal
        open={restartOpen}
        onOpenChange={(open) => {
          if (!restartPending) setRestartOpen(open)
        }}
        size="sm"
        title="重新开始这次情景模拟？"
        description="当前未完成的草稿、已作答内容和用时会被清空并重新计时；已完成的历史成绩、每日统计以及单元学习进度都不会受影响。"
        footer={
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => setRestartOpen(false)}
              disabled={restartPending}
            >
              继续当前模拟
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => void handleConfirmRestart()}
              loading={restartPending}
              disabled={restartPending}
            >
              {!restartPending && <RotateCcw aria-hidden="true" />}
              确认重新开始
            </Button>
          </>
        }
      />
    </section>
  )
}
