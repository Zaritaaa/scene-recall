import { Check, CircleX, MessageCircle } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { SpeechButton } from '@/features/learning/components/speech-button'
import { cn } from '@/lib/utils'
import type { SceneUnit } from '@/types/content'
import type { SimulationAnswerRecord } from '@/types/progress'

interface SimulationTimelineProps {
  unit: SceneUnit
  visibleRoundCount: number
  currentRoundIndex: number
  feedbackRoundId: string | null
  answerByRoundId: ReadonlyMap<string, SimulationAnswerRecord>
  activeAudioKey: string | null
  isSpeaking: boolean
  onSpeak: (key: string, text: string) => void
}

/** 连续对话时间线：随着作答逐轮展开，上一轮的对话与作答结果持续保留 */
export function SimulationTimeline({
  unit,
  visibleRoundCount,
  currentRoundIndex,
  feedbackRoundId,
  answerByRoundId,
  activeAudioKey,
  isSpeaking,
  onSpeak,
}: SimulationTimelineProps) {
  const rounds = unit.simulation.rounds
  const safeVisibleCount = Math.min(Math.max(visibleRoundCount, 0), rounds.length)
  const visibleRounds = rounds.slice(0, safeVisibleCount)

  return (
    <Card className="animate-sr-fade-up gap-0 py-0">
      <div className="flex flex-col gap-4 p-4 md:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-start gap-3">
            <span
              className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary-hover"
              aria-hidden="true"
            >
              <MessageCircle className="size-4" />
            </span>
            <div className="flex min-w-0 flex-col gap-0.5">
              <h2 className="text-h3 text-foreground">连续对话</h2>
              <p className="text-small text-muted-foreground">
                围绕同一段真实交流逐轮展开；英文原文与中文翻译默认显示，可逐句或整轮播放。
              </p>
            </div>
          </div>
          <Badge variant="neutral">
            已展开 {safeVisibleCount} / {rounds.length} 轮
          </Badge>
        </div>

        <div className="flex flex-col gap-4">
          {visibleRounds.map((round, roundIndex) => {
            const isCurrent = roundIndex === currentRoundIndex
            const answer = answerByRoundId.get(round.id)
            const showSummary = Boolean(answer && round.id !== feedbackRoundId)
            const roundAudioKey = `round:${round.id}`

            return (
              <section
                key={round.id}
                aria-label={`第 ${roundIndex + 1} 轮对话`}
                className={cn(
                  'flex flex-col gap-3 rounded-2xl border p-3.5 transition-colors md:p-4',
                  isCurrent
                    ? 'border-primary/30 bg-gradient-to-br from-primary-soft/45 via-card to-honey-soft/45 shadow-xs'
                    : 'border-border bg-muted/20',
                )}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      aria-hidden="true"
                      className={cn(
                        'flex size-7 shrink-0 items-center justify-center rounded-xl text-caption font-semibold tabular-nums',
                        isCurrent
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-card text-muted-foreground shadow-xs',
                      )}
                    >
                      {roundIndex + 1}
                    </span>
                    <span className="text-small font-medium text-foreground">
                      第 {roundIndex + 1} 轮对话
                    </span>
                    {isCurrent && <Badge variant="honey">当前</Badge>}
                    {answer && (
                      <Badge variant={answer.isCorrect ? 'success' : 'error'}>
                        {answer.isCorrect ? (
                          <Check className="size-3" aria-hidden="true" />
                        ) : (
                          <CircleX className="size-3" aria-hidden="true" />
                        )}
                        {answer.isCorrect ? '已答对' : '待巩固'}
                      </Badge>
                    )}
                  </div>

                  <SpeechButton
                    speaking={activeAudioKey === roundAudioKey && isSpeaking}
                    onSpeak={() =>
                      onSpeak(roundAudioKey, round.turns.map((turn) => turn.text).join(' '))
                    }
                    ariaLabel={`播放第 ${roundIndex + 1} 轮整轮对话`}
                    label="播放整轮"
                    variant={isCurrent ? 'default' : 'outline'}
                    size="sm"
                  />
                </div>

                <div
                  className={cn(
                    'flex flex-col gap-3 rounded-xl p-3.5',
                    isCurrent ? 'bg-card/85' : 'bg-card/60',
                  )}
                >
                  {round.turns.map((turn, turnIndex) => {
                    const roleIndex = unit.intro.roles.findIndex(
                      (role) => role.name === turn.speaker,
                    )
                    const turnAudioKey = `turn:${round.id}:${turnIndex}`
                    return (
                      <div
                        key={`${turn.speaker}-${turnIndex}`}
                        className="flex items-start gap-2.5"
                      >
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
                          {turn.zh && <p className="text-small text-muted-foreground">{turn.zh}</p>}
                        </div>
                        <SpeechButton
                          speaking={activeAudioKey === turnAudioKey && isSpeaking}
                          onSpeak={() => onSpeak(turnAudioKey, turn.text)}
                          ariaLabel={`朗读 ${turn.speaker} 的这句话`}
                          variant="ghost"
                          size="icon-sm"
                        />
                      </div>
                    )
                  })}
                </div>

                {showSummary && answer && (
                  <div
                    className={cn(
                      'flex flex-col gap-1 rounded-xl border px-3.5 py-3',
                      answer.isCorrect
                        ? 'border-success/20 bg-success-soft/50'
                        : 'border-destructive/20 bg-error-soft/45',
                    )}
                  >
                    <div className="flex items-start gap-2">
                      <span
                        aria-hidden="true"
                        className={cn(
                          'mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md',
                          answer.isCorrect
                            ? 'bg-success-soft text-success'
                            : 'bg-error-soft text-destructive',
                        )}
                      >
                        {answer.isCorrect ? (
                          <Check className="size-3" strokeWidth={2.6} />
                        ) : (
                          <CircleX className="size-3" />
                        )}
                      </span>
                      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <p className="text-small font-medium text-foreground">
                          {round.question.prompt}
                        </p>
                        <p className="text-caption font-normal text-muted-foreground">
                          你的答案：
                          <span className={answer.isCorrect ? 'text-success' : 'text-destructive'}>
                            {answer.answer}
                          </span>
                          {!answer.isCorrect && (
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
                  </div>
                )}
              </section>
            )
          })}
        </div>

        {safeVisibleCount < rounds.length && (
          <p className="text-center text-caption font-normal text-muted-foreground">
            完成当前任务后，下一轮对话会自然接续出现。
          </p>
        )}
      </div>
    </Card>
  )
}
