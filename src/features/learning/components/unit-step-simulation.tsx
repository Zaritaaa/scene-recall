import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import {
  ArrowRight,
  AudioLines,
  Check,
  CheckCircle2,
  CircleX,
  Ear,
  Headphones,
  Lightbulb,
  RotateCcw,
  Trophy,
} from 'lucide-react'
import { ProgressRing } from '@/components/common/progress-ring'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { SpeechButton } from '@/features/learning/components/speech-button'
import { StepHeading } from '@/features/learning/components/step-heading'
import { useSpeechSynthesis } from '@/hooks/use-speech-synthesis'
import { toast } from '@/lib/toast'
import { cn } from '@/lib/utils'
import type { SimulationAnswerRecord } from '@/types/progress'
import type { SimulationStepResult, UnitLearningData } from '@/types/scenario'

interface UnitStepSimulationProps {
  data: UnitLearningData
  onAnswer: (roundId: string, answer: string) => Promise<SimulationStepResult | null>
  onRestart: () => Promise<boolean>
  restartPending: boolean
}

interface AnswerFeedback {
  roundId: string
  answer: string
  isCorrect: boolean
  attemptCompleted: boolean
}

/** Step 5 情景模拟：对话听力 + 选择题 + 填空题，逐题保存并展示反馈 */
export function UnitStepSimulation({
  data,
  onAnswer,
  onRestart,
  restartPending,
}: UnitStepSimulationProps) {
  const rounds = data.unit.simulation.rounds
  const totalRounds = rounds.length
  const { supported, isSpeaking, speak, stop } = useSpeechSynthesis()

  // 提交/重置后先本地覆盖，等 liveQuery 推送新的 simulationAnswers 后自动切换回已保存数据
  const [optimisticAnswers, setOptimisticAnswers] = useState<{
    base: SimulationAnswerRecord[]
    answers: SimulationAnswerRecord[]
  } | null>(null)
  const localAnswers =
    optimisticAnswers && optimisticAnswers.base === data.simulationAnswers
      ? optimisticAnswers.answers
      : data.simulationAnswers
  const [feedback, setFeedback] = useState<AnswerFeedback | null>(null)
  const [selectedOption, setSelectedOption] = useState<string | null>(null)
  const [fillValue, setFillValue] = useState('')
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [showTranscript, setShowTranscript] = useState(false)
  const [activeKey, setActiveKey] = useState<string | null>(null)

  const answerByRoundId = useMemo(
    () => new Map(localAnswers.map((item) => [item.roundId, item])),
    [localAnswers],
  )
  const feedbackRound = feedback
    ? (rounds.find((round) => round.id === feedback.roundId) ?? null)
    : null
  const showFeedback = Boolean(feedback && feedbackRound)
  const allAnswered = totalRounds > 0 && rounds.every((round) => answerByRoundId.has(round.id))
  const resultVisible = !showFeedback && allAnswered
  const firstUnansweredRound = rounds.find((round) => !answerByRoundId.has(round.id)) ?? null
  const displayRound = showFeedback ? feedbackRound : resultVisible ? null : firstUnansweredRound
  const displayRoundIndex = displayRound
    ? rounds.findIndex((round) => round.id === displayRound.id)
    : -1

  function handleSpeak(key: string, text: string) {
    const started = speak(text)
    if (!started) {
      setActiveKey(null)
      toast.warning('当前浏览器不支持语音朗读', {
        description: '建议使用 Chrome 或 Edge 浏览器打开。',
      })
      return
    }
    setActiveKey(key)
  }

  async function submitAnswer(answer: string) {
    if (!displayRound || submitting || feedback) return
    const trimmed = answer.trim()
    if (!trimmed) {
      setFormError(
        displayRound.question.kind === 'choice' ? '请先选择一个答案。' : '请先填写你的答案。',
      )
      return
    }

    setSubmitting(true)
    setFormError(null)
    try {
      const result = await onAnswer(displayRound.id, trimmed)
      if (!result) {
        setFormError('答案提交失败，请稍后再试一次。')
        return
      }
      stop()
      setActiveKey(null)
      setOptimisticAnswers({
        base: data.simulationAnswers,
        answers: result.progress.simulationAnswers ?? [],
      })
      setFeedback({
        roundId: result.roundId,
        answer: trimmed,
        isCorrect: result.isCorrect,
        attemptCompleted: result.attemptCompleted,
      })
    } finally {
      setSubmitting(false)
    }
  }

  function handleFillSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void submitAnswer(fillValue)
  }

  function handleContinue() {
    if (!feedback) return
    stop()
    setActiveKey(null)
    setFeedback(null)
    setSelectedOption(null)
    setFillValue('')
    setFormError(null)
    setShowTranscript(false)
  }

  async function handleRestart() {
    if (restartPending) return
    const restarted = await onRestart()
    if (!restarted) return
    stop()
    setActiveKey(null)
    setOptimisticAnswers({ base: data.simulationAnswers, answers: [] })
    setFeedback(null)
    setSelectedOption(null)
    setFillValue('')
    setFormError(null)
    setShowTranscript(false)
  }

  const correctCount = localAnswers.filter((item) => item.isCorrect).length
  const currentPercent = totalRounds > 0 ? Math.round((correctCount / totalRounds) * 100) : 0
  const resultAttempts = Math.max(data.progress.attempts, 1)
  const resultBestScore = Math.max(data.progress.bestSimulationScore ?? 0, currentPercent)
  const ringVariant: 'default' | 'honey' | 'success' =
    currentPercent >= 80 ? 'success' : currentPercent >= 60 ? 'honey' : 'default'

  const answeredRecord = displayRound ? (answerByRoundId.get(displayRound.id) ?? null) : null
  const revealTranscript = Boolean(
    displayRound && (!displayRound.listenFirst || showTranscript || answeredRecord),
  )
  const revealZh = Boolean(displayRound && (!displayRound.listenFirst || answeredRecord))

  return (
    <section className="flex flex-col gap-4" aria-label="情景模拟">
      <StepHeading
        step={5}
        title="情景模拟"
        meta={`共 ${totalRounds} 题 · ${data.unit.simulation.title}`}
        description="听力对话已经融入模拟任务：先听对话，再完成选择题和填空题。对话可以反复播放，答完全部题目即可进入学习总结。"
      />

      {!supported && (
        <p className="px-1 text-caption font-normal text-muted-foreground">
          当前浏览器不支持语音朗读，听力题可以点击「显示原文」后作答。
        </p>
      )}

      {displayRound ? (
        <>
          <Card className="animate-sr-fade-up gap-0 py-0">
            <div className="flex flex-col gap-4 p-4 md:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="secondary" className="bg-primary-soft text-primary-hover">
                    第 {displayRoundIndex + 1} / {totalRounds} 题
                  </Badge>
                  <Badge variant={displayRound.question.kind === 'choice' ? 'honey' : 'info'}>
                    {displayRound.question.kind === 'choice' ? '选择题' : '填空题'}
                  </Badge>
                  {displayRound.listenFirst && (
                    <Badge variant="neutral">
                      <Headphones className="size-3" aria-hidden="true" />
                      听力对话
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-1" aria-hidden="true">
                  {rounds.map((round, index) => {
                    const done = answerByRoundId.has(round.id)
                    const isCurrent = index === displayRoundIndex
                    return (
                      <span
                        key={round.id}
                        className={cn(
                          'h-1.5 rounded-full transition-all duration-300',
                          isCurrent
                            ? 'w-4 bg-primary'
                            : done
                              ? 'w-1.5 bg-primary/50'
                              : 'w-1.5 bg-border-strong',
                        )}
                      />
                    )
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-3 rounded-2xl border border-border bg-gradient-to-br from-primary-soft/45 via-card to-honey-soft/45 p-3.5 md:p-4">
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex items-center gap-2">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-card text-primary-hover shadow-xs">
                      <Headphones className="size-4" aria-hidden="true" />
                    </span>
                    <div className="flex flex-col">
                      <span className="text-small font-medium text-foreground">
                        {displayRound.listenFirst ? '先听对话，再回答问题' : '对话原文'}
                      </span>
                      <span className="text-caption font-normal text-muted-foreground">
                        {displayRound.listenFirst && !revealTranscript
                          ? '原文已隐藏，作答后会自动显示'
                          : '可以重听整段对话，也可以逐句播放'}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <SpeechButton
                      speaking={activeKey === `dialogue:${displayRound.id}` && isSpeaking}
                      onSpeak={() =>
                        handleSpeak(
                          `dialogue:${displayRound.id}`,
                          displayRound.turns.map((turn) => turn.text).join(' '),
                        )
                      }
                      ariaLabel="播放整段对话"
                      label="播放对话"
                      variant="default"
                      size="sm"
                    />
                    {displayRound.listenFirst && !revealTranscript && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setShowTranscript(true)}
                      >
                        <Ear aria-hidden="true" />
                        显示原文
                      </Button>
                    )}
                  </div>
                </div>

                {revealTranscript ? (
                  <div className="flex flex-col gap-3 rounded-xl bg-card/85 p-3.5">
                    {displayRound.turns.map((turn, index) => {
                      const roleIndex = data.unit.intro.roles.findIndex(
                        (role) => role.name === turn.speaker,
                      )
                      const turnKey = `turn:${displayRound.id}:${index}`
                      return (
                        <div key={`${turn.speaker}-${index}`} className="flex items-start gap-2.5">
                          <span
                            aria-hidden="true"
                            className={cn(
                              'flex size-8 shrink-0 items-center justify-center rounded-xl text-caption font-semibold',
                              roleIndex === 0
                                ? 'bg-primary-soft text-primary-hover'
                                : 'bg-honey-soft text-honey-foreground',
                            )}
                          >
                            {turn.speaker.trim().slice(0, 1).toUpperCase()}
                          </span>
                          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                            <span className="text-caption font-medium text-muted-foreground">
                              {turn.speaker}
                            </span>
                            <p className="text-body font-medium text-foreground">{turn.text}</p>
                            {revealZh && turn.zh && (
                              <p className="text-small text-muted-foreground">{turn.zh}</p>
                            )}
                          </div>
                          <SpeechButton
                            speaking={activeKey === turnKey && isSpeaking}
                            onSpeak={() => handleSpeak(turnKey, turn.text)}
                            ariaLabel={`朗读 ${turn.speaker} 的这句话`}
                            variant="ghost"
                            size="icon-sm"
                          />
                        </div>
                      )
                    })}
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-1.5 rounded-xl border border-dashed border-border-strong bg-card/60 px-4 py-5 text-center">
                    <span className="flex size-10 items-center justify-center rounded-2xl bg-primary-soft text-primary-hover">
                      <AudioLines className="size-5" aria-hidden="true" />
                    </span>
                    <p className="text-small font-medium text-foreground">
                      点击「播放对话」，仔细听一听
                    </p>
                    <p className="text-caption font-normal text-muted-foreground">
                      没听清可以再播放一次；如果确实听不出来，也可以点击「显示原文」。
                    </p>
                  </div>
                )}
              </div>
            </div>
          </Card>

          <Card className="animate-sr-fade-up gap-0 py-0" style={{ animationDelay: '60ms' }}>
            <div className="flex flex-col gap-4 p-4 md:p-5">
              <div className="flex flex-col gap-1.5">
                <p className="text-caption font-normal text-muted-foreground">
                  {displayRound.listenFirst && !answeredRecord
                    ? '听完对话后，回答下面的问题'
                    : '根据上面的对话，完成本题'}
                </p>
                <h3 className="text-h3 leading-6 text-foreground md:text-[1.0625rem]">
                  {displayRound.question.prompt}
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
                    >
                      {feedback.isCorrect ? (
                        <CheckCircle2 className="size-5" aria-hidden="true" />
                      ) : (
                        <CircleX className="size-5" aria-hidden="true" />
                      )}
                    </span>
                    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                      <p
                        className={cn(
                          'text-h4',
                          feedback.isCorrect ? 'text-success' : 'text-destructive',
                        )}
                      >
                        {feedback.isCorrect ? '回答正确，很自然！' : '这次没答对，看看正确答案'}
                      </p>
                      <div className="flex flex-col gap-1 text-small text-foreground">
                        {feedback.isCorrect ? (
                          <p>你的答案：{feedback.answer}</p>
                        ) : (
                          <>
                            <p>
                              正确答案：
                              <span className="font-medium">{displayRound.question.answer}</span>
                            </p>
                            <p>你的答案：{feedback.answer}</p>
                          </>
                        )}
                        {displayRound.question.explanation && (
                          <p className="text-muted-foreground">
                            {displayRound.question.explanation}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2.5 border-t border-foreground/10 pt-3 sm:flex-row sm:items-center sm:justify-between">
                    <span className="text-caption font-normal tabular-nums text-muted-foreground">
                      已完成 {localAnswers.length} / {totalRounds} 题 · 答对 {correctCount} 题
                    </span>
                    <Button
                      type="button"
                      onClick={handleContinue}
                      className="w-full shrink-0 sm:w-auto"
                    >
                      {feedback.attemptCompleted ? '查看本次结果' : '继续下一题'}
                      <ArrowRight aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              ) : displayRound.question.kind === 'choice' ? (
                <fieldset className="flex flex-col gap-2.5" disabled={submitting}>
                  <legend className="sr-only">{displayRound.question.prompt}</legend>
                  {(displayRound.question.options ?? []).map((option, index) => {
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
                          name={`answer-${displayRound.id}`}
                          value={option}
                          checked={selected}
                          onChange={() => setSelectedOption(option)}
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
                          <Check
                            className="size-4 shrink-0 text-primary-hover"
                            aria-hidden="true"
                          />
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
                      onClick={() => void submitAnswer(selectedOption ?? '')}
                      disabled={!selectedOption || submitting}
                      loading={submitting}
                      className="w-full sm:w-auto"
                    >
                      {!submitting && <Check />}
                      提交答案
                    </Button>
                  </div>
                </fieldset>
              ) : (
                <form onSubmit={handleFillSubmit} className="flex flex-col gap-3">
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor={`fill-${displayRound.id}`}
                      className="text-small font-medium text-foreground"
                    >
                      你的答案
                    </label>
                    <Input
                      id={`fill-${displayRound.id}`}
                      value={fillValue}
                      onChange={(event) => {
                        setFillValue(event.target.value)
                        if (formError) setFormError(null)
                      }}
                      placeholder="在这里填写英文答案…"
                      autoComplete="off"
                      autoCapitalize="off"
                      spellCheck={false}
                      disabled={submitting}
                      aria-invalid={formError ? true : undefined}
                      aria-describedby={`fill-hint-${displayRound.id}`}
                      className="h-12 text-body"
                    />
                    <p
                      id={`fill-hint-${displayRound.id}`}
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
                      {!submitting && <Check />}
                      提交答案
                    </Button>
                  </div>
                </form>
              )}
            </div>
          </Card>
        </>
      ) : resultVisible ? (
        <div className="flex flex-col gap-4">
          <Card className="animate-sr-scale-in gap-0 overflow-hidden py-0">
            <div className="flex flex-col gap-5 bg-gradient-to-br from-honey-soft/80 via-card to-primary-soft/50 p-4 md:p-6">
              <div className="flex flex-col items-center gap-4 text-center md:flex-row md:items-center md:gap-6 md:text-left">
                <ProgressRing
                  value={currentPercent}
                  size={120}
                  strokeWidth={10}
                  variant={ringVariant}
                  aria-label={`本次模拟正确率 ${currentPercent}%`}
                >
                  <div className="flex flex-col items-center">
                    <span className="text-[1.75rem] leading-8 font-semibold tabular-nums text-foreground">
                      {currentPercent}%
                    </span>
                    <span className="text-caption font-normal text-muted-foreground">
                      本次正确率
                    </span>
                  </div>
                </ProgressRing>

                <div className="flex min-w-0 flex-1 flex-col items-center gap-2 md:items-start">
                  <Badge variant="honey" dot>
                    {data.unit.simulation.title}
                  </Badge>
                  <h3 className="text-h2 text-foreground">
                    {currentPercent === 100
                      ? '全部答对，表达很自然！'
                      : currentPercent >= 60
                        ? '顺利完成本次交流任务！'
                        : '完成比完美更重要'}
                  </h3>
                  <p className="max-w-xl text-small text-muted-foreground">
                    本次答对 {correctCount} / {totalRounds}{' '}
                    题。模拟正确率只作为练习反馈，不影响继续学习；准备好后点击下方「进入学习总结」完成本单元。
                  </p>
                  <div className="mt-1 flex flex-wrap justify-center gap-2 md:justify-start">
                    <span className="rounded-full bg-card px-3 py-1 text-caption font-medium text-foreground shadow-xs">
                      答对 {correctCount} / {totalRounds} 题
                    </span>
                    <span className="rounded-full bg-card px-3 py-1 text-caption font-medium text-foreground shadow-xs">
                      最佳成绩 {resultBestScore}%
                    </span>
                    <span className="rounded-full bg-card px-3 py-1 text-caption font-medium text-foreground shadow-xs">
                      已练 {resultAttempts} 次
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-2.5 border-t border-border/70 pt-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="flex items-start gap-2 text-caption font-normal text-muted-foreground">
                  <Lightbulb
                    className="mt-0.5 size-3.5 shrink-0 text-honey-foreground"
                    aria-hidden="true"
                  />
                  再练一次会清空本轮作答，但最佳成绩和已完成步骤会保留。
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => void handleRestart()}
                  loading={restartPending}
                  disabled={restartPending}
                  className="w-full shrink-0 sm:w-auto"
                >
                  {!restartPending && <RotateCcw />}
                  再练一次
                </Button>
              </div>
            </div>
          </Card>

          <Card className="animate-sr-fade-up gap-0 py-0" style={{ animationDelay: '70ms' }}>
            <div className="flex flex-col gap-3.5 p-4 md:p-5">
              <div className="flex items-center gap-2">
                <Trophy className="size-4 text-honey-foreground" aria-hidden="true" />
                <h3 className="text-h3 text-foreground">答题回顾</h3>
              </div>
              <ol className="flex flex-col gap-2.5">
                {rounds.map((round, index) => {
                  const record = answerByRoundId.get(round.id)
                  const correct = record?.isCorrect ?? false
                  return (
                    <li
                      key={round.id}
                      className="flex flex-col gap-1.5 rounded-2xl border border-border bg-muted/25 p-3.5"
                    >
                      <div className="flex items-start gap-2.5">
                        <span
                          className={cn(
                            'mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-lg',
                            correct
                              ? 'bg-success-soft text-success'
                              : 'bg-error-soft text-destructive',
                          )}
                        >
                          {correct ? (
                            <Check className="size-3.5" strokeWidth={2.6} aria-hidden="true" />
                          ) : (
                            <CircleX className="size-3.5" aria-hidden="true" />
                          )}
                        </span>
                        <div className="flex min-w-0 flex-1 flex-col gap-1">
                          <p className="text-small font-medium text-foreground">
                            第 {index + 1} 题 · {round.question.prompt}
                          </p>
                          <p className="text-caption font-normal text-muted-foreground">
                            你的答案：
                            <span className={correct ? 'text-success' : 'text-destructive'}>
                              {record?.answer}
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
        </div>
      ) : (
        <Card variant="dashed">
          <p className="px-4 py-8 text-center text-small text-muted-foreground">
            这个单元暂时还没有情景模拟题，可以先返回场景详情。
          </p>
        </Card>
      )}
    </section>
  )
}
