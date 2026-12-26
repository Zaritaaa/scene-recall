import { useState } from 'react'
import {
  Bookmark,
  BookmarkCheck,
  Check,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Volume2,
} from 'lucide-react'
import { RelatedSceneLinks } from '@/features/vocabulary/components/related-scene-links'
import { WordStatusBadge } from '@/features/vocabulary/components/word-status-badge'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { useSpeechSynthesis } from '@/hooks/use-speech-synthesis'
import { assetUrl } from '@/lib/asset-url'
import { toast } from '@/lib/toast'
import { cn } from '@/lib/utils'
import { WORD_PHASE_LABELS, WORD_PHASE_OPTIONS } from '@/services/vocabulary'
import type { WordPhase } from '@/types/progress'
import type { StudyWordData } from '@/types/vocabulary'

interface StudyWordCardProps {
  data: StudyWordData
  favoritePending: boolean
  phasePending: boolean
  navigationDisabled: boolean
  onToggleFavorite: () => void
  onSetPhase: (phase: WordPhase) => void
  onPrev: () => void
  onNext: () => void
}

/** 单词学习主卡片：按单词 id 作为 key 渲染，切换单词时自动重置例句并停止朗读 */
export function StudyWordCard({
  data,
  favoritePending,
  phasePending,
  navigationDisabled,
  onToggleFavorite,
  onSetPhase,
  onPrev,
  onNext,
}: StudyWordCardProps) {
  const { word, progress, displayStatus, isFavorite, relatedScenes, prevWordId, nextWordId } = data
  const { supported, isSpeaking, speak } = useSpeechSynthesis()
  const [exampleIndex, setExampleIndex] = useState(0)

  const examples = word.examples
  const safeExampleIndex = exampleIndex < examples.length ? exampleIndex : 0
  const example = examples[safeExampleIndex] ?? examples[0]
  if (!example) return null

  const exampleScene = example.sceneId
    ? relatedScenes.find((scene) => scene.id === example.sceneId)
    : undefined
  const currentPhase = progress?.phase ?? null
  const hasMultipleExamples = examples.length > 1

  function handleSpeak() {
    const started = speak(word.text)
    if (!started) {
      toast.warning('当前浏览器不支持语音朗读', {
        description: '建议使用 Chrome 或 Edge 浏览器打开。',
      })
    }
  }

  function handleNextExample() {
    setExampleIndex((current) => (current + 1) % examples.length)
  }

  return (
    <Card className="gap-0 py-0">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-3.5 md:px-6">
        <div className="flex flex-wrap items-center gap-2">
          <WordStatusBadge status={displayStatus} />
          {displayStatus === 'new' && (
            <span className="text-caption font-normal text-muted-foreground">
              收藏或标记掌握状态后计入学习
            </span>
          )}
          {displayStatus === 'due' && (
            <span className="text-caption font-normal text-muted-foreground">
              已到复习时间，先回顾一下再继续
            </span>
          )}
        </div>
        <Button
          type="button"
          variant={isFavorite ? 'secondary' : 'outline'}
          size="sm"
          onClick={onToggleFavorite}
          loading={favoritePending}
          aria-pressed={isFavorite}
        >
          {!favoritePending && (isFavorite ? <BookmarkCheck /> : <Bookmark />)}
          {isFavorite ? '已收藏' : '收藏'}
        </Button>
      </div>

      <div className="flex flex-col gap-6 px-5 py-6 md:px-6 md:py-7">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-word break-words text-foreground">{word.text}</h2>
            <Button
              type="button"
              variant="secondary"
              onClick={handleSpeak}
              aria-label={isSpeaking ? `重新朗读 ${word.text}` : `朗读 ${word.text}`}
              aria-pressed={isSpeaking}
            >
              <Volume2
                className={cn(isSpeaking && 'animate-pulse text-primary-hover')}
                aria-hidden="true"
              />
              {isSpeaking ? '朗读中…' : '播放发音'}
            </Button>
          </div>
          <p className="text-body text-muted-foreground">{word.phonetic}</p>
          {!supported && (
            <p className="text-caption font-normal text-muted-foreground">
              当前浏览器不支持语音朗读，建议使用 Chrome 或 Edge 浏览器。
            </p>
          )}
        </div>

        <div className="grid gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-6">
          <div className="flex flex-col gap-4">
            <div className="overflow-hidden rounded-xl border border-border bg-muted">
              <img
                src={assetUrl(word.imageUrl)}
                alt={`${word.text} 的主题插画`}
                className="aspect-[3/2] w-full object-cover"
                loading="lazy"
              />
            </div>
            <div className="flex flex-col gap-2">
              <h3 className="text-small font-medium text-muted-foreground">关联场景</h3>
              <RelatedSceneLinks scenes={relatedScenes} />
            </div>
          </div>

          <div className="flex flex-col gap-5">
            <section className="flex flex-col gap-2.5">
              <h3 className="text-small font-medium text-muted-foreground">中文释义</h3>
              <ul className="flex flex-col gap-2">
                {word.meanings.map((meaning, index) => (
                  <li key={`${meaning.partOfSpeech}-${index}`} className="flex items-start gap-2">
                    <span className="mt-0.5 shrink-0 rounded bg-primary-soft px-1.5 py-0.5 text-caption font-medium text-primary-hover">
                      {meaning.partOfSpeech}
                    </span>
                    <span className="text-body text-foreground">{meaning.definition}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="flex flex-col gap-2.5">
              <h3 className="text-small font-medium text-muted-foreground">常用搭配</h3>
              <div className="flex flex-wrap gap-2">
                {word.collocations.map((collocation) => (
                  <span
                    key={collocation}
                    className="rounded-full bg-muted px-3 py-1 text-small text-foreground"
                  >
                    {collocation}
                  </span>
                ))}
              </div>
            </section>
          </div>
        </div>

        <section className="rounded-xl border border-border bg-honey-soft/55 p-4 md:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-small font-medium text-muted-foreground">场景化例句</h3>
              {exampleScene && (
                <Badge variant="honey" dot>
                  {exampleScene.nameZh}场景
                </Badge>
              )}
            </div>
            {hasMultipleExamples && (
              <button
                type="button"
                onClick={handleNextExample}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-sm text-small font-medium text-primary-hover transition-colors hover:text-primary focus-visible:ring-3 focus-visible:ring-ring/30 focus-visible:outline-none"
              >
                <RefreshCw className="size-3.5" aria-hidden="true" />
                换一个例句
              </button>
            )}
          </div>

          <div
            className="mt-3 flex min-h-[4.5rem] flex-col justify-center gap-1.5"
            aria-live="polite"
          >
            <p className="text-body font-medium text-foreground md:text-[1.0625rem] md:leading-7">
              “{example.en}”
            </p>
            <p className="text-small text-muted-foreground md:text-body">{example.zh}</p>
          </div>

          {hasMultipleExamples && (
            <div className="mt-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-1.5">
                {examples.map((_, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => setExampleIndex(index)}
                    aria-label={`查看第 ${index + 1} 个例句`}
                    aria-current={index === safeExampleIndex ? 'true' : undefined}
                    className={cn(
                      'h-1.5 cursor-pointer rounded-full transition-all focus-visible:ring-3 focus-visible:ring-ring/30 focus-visible:outline-none',
                      index === safeExampleIndex
                        ? 'w-5 bg-primary'
                        : 'w-1.5 bg-border-strong hover:bg-muted-foreground/50',
                    )}
                  />
                ))}
              </div>
              <span className="text-caption font-normal tabular-nums text-muted-foreground">
                例句 {safeExampleIndex + 1} / {examples.length}
              </span>
            </div>
          )}
        </section>
      </div>

      <div className="flex flex-col gap-4 border-t border-border px-5 py-4 md:flex-row md:items-end md:justify-between md:px-6">
        <div className="flex flex-col gap-2">
          <span className="text-caption font-normal text-muted-foreground">标记掌握状态</span>
          <div className="flex flex-wrap items-center gap-2">
            {WORD_PHASE_OPTIONS.map((phase) => {
              const isActive = currentPhase === phase
              return (
                <Button
                  key={phase}
                  type="button"
                  size="sm"
                  variant={isActive ? 'default' : 'outline'}
                  onClick={() => onSetPhase(phase)}
                  disabled={phasePending}
                  aria-pressed={isActive}
                >
                  {isActive && <Check />}
                  {WORD_PHASE_LABELS[phase]}
                </Button>
              )
            })}
          </div>
        </div>

        <div className="flex flex-col gap-2 sm:items-end">
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onPrev}
              disabled={!prevWordId || navigationDisabled}
            >
              <ChevronLeft />
              上一个
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onNext}
              disabled={!nextWordId || navigationDisabled}
            >
              下一个
              <ChevronRight />
            </Button>
          </div>
          <span className="text-caption font-normal tabular-nums text-muted-foreground">
            第 {data.index + 1} / {data.total} 个单词
          </span>
        </div>
      </div>
    </Card>
  )
}
