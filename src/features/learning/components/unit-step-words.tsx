import { useState } from 'react'
import { Bookmark, BookmarkCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { SpeechButton } from '@/features/learning/components/speech-button'
import { StepHeading } from '@/features/learning/components/step-heading'
import { WordStatusBadge } from '@/features/vocabulary/components/word-status-badge'
import { useSpeechSynthesis } from '@/hooks/use-speech-synthesis'
import { assetUrl } from '@/lib/asset-url'
import { toast } from '@/lib/toast'
import type { UnitWordView } from '@/types/scenario'

interface UnitStepWordsProps {
  words: UnitWordView[]
  favoritePendingWordId: string | null
  onToggleFavorite: (word: UnitWordView) => void
}

/** Step 2 核心单词学习：音标、发音、场景释义、搭配、例句与收藏 */
export function UnitStepWords({
  words,
  favoritePendingWordId,
  onToggleFavorite,
}: UnitStepWordsProps) {
  const { supported, isSpeaking, speak } = useSpeechSynthesis()
  const [activeKey, setActiveKey] = useState<string | null>(null)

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

  return (
    <section className="flex flex-col gap-4" aria-label="核心单词学习">
      <StepHeading
        step={2}
        title="核心单词学习"
        meta={`共 ${words.length} 个场景词汇`}
        description="听发音、看场景释义与例句；收藏的单词会同步到「我的单词本」。当天首次收藏会计入今日学习，重复操作不会重复计数。"
      />

      {!supported && (
        <p className="px-1 text-caption font-normal text-muted-foreground">
          当前浏览器不支持语音朗读，建议使用 Chrome 或 Edge 浏览器。
        </p>
      )}

      {words.map((word, index) => {
        const wordKey = `word:${word.wordId}`
        const exampleKey = `example:${word.wordId}`
        const favoritePending = favoritePendingWordId === word.wordId
        const meaningLine = word.meanings
          .map((meaning) => `${meaning.partOfSpeech} ${meaning.definition}`)
          .join('；')

        return (
          <Card
            key={word.wordId}
            className="animate-sr-fade-up gap-0 overflow-hidden py-0"
            style={{ animationDelay: `${Math.min(index, 5) * 50}ms` }}
          >
            <div className="flex flex-col gap-4 p-4 md:flex-row md:gap-5 md:p-5">
              <div className="relative shrink-0 overflow-hidden rounded-xl border border-border bg-muted md:w-44">
                <img
                  src={assetUrl(word.imageUrl)}
                  alt={`${word.text} 的主题插画`}
                  className="aspect-[16/9] w-full object-cover md:absolute md:inset-0 md:aspect-auto md:size-full"
                  loading="lazy"
                />
              </div>

              <div className="flex min-w-0 flex-1 flex-col gap-3.5">
                <div className="flex flex-wrap items-start justify-between gap-2.5">
                  <div className="flex min-w-0 flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                      <h3 className="text-[1.625rem] leading-9 font-semibold tracking-tight break-words text-foreground">
                        {word.text}
                      </h3>
                      <WordStatusBadge status={word.displayStatus} />
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-small text-muted-foreground">{word.phonetic}</span>
                      <SpeechButton
                        speaking={activeKey === wordKey && isSpeaking}
                        onSpeak={() => handleSpeak(wordKey, word.text)}
                        ariaLabel={`朗读单词 ${word.text}`}
                        variant="secondary"
                        size="icon-sm"
                      />
                    </div>
                  </div>

                  <Button
                    type="button"
                    variant={word.isFavorite ? 'secondary' : 'outline'}
                    size="sm"
                    onClick={() => onToggleFavorite(word)}
                    loading={favoritePending}
                    aria-pressed={word.isFavorite}
                    aria-label={`${word.isFavorite ? '取消收藏' : '收藏'}单词 ${word.text}`}
                  >
                    {!favoritePending && (word.isFavorite ? <BookmarkCheck /> : <Bookmark />)}
                    {word.isFavorite ? '已收藏' : '收藏'}
                  </Button>
                </div>

                <div className="flex flex-col gap-1">
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <span className="shrink-0 rounded bg-primary-soft px-1.5 py-0.5 text-caption font-medium text-primary-hover">
                      场景释义
                    </span>
                    <span className="text-body text-foreground">{word.sense}</span>
                  </div>
                  {meaningLine && (
                    <p className="text-caption font-normal text-muted-foreground">
                      常用释义：{meaningLine}
                    </p>
                  )}
                </div>

                {word.collocations.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="mr-0.5 text-caption font-normal text-muted-foreground">
                      常用搭配
                    </span>
                    {word.collocations.map((collocation) => (
                      <span
                        key={collocation}
                        className="rounded-full bg-muted px-2.5 py-0.5 text-caption font-medium text-foreground"
                      >
                        {collocation}
                      </span>
                    ))}
                  </div>
                )}

                <div className="rounded-xl border border-honey/25 bg-honey-soft/55 p-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 flex-col gap-1">
                      <span className="text-caption font-medium text-honey-foreground">
                        场景例句
                      </span>
                      <p className="text-small font-medium text-foreground md:text-body">
                        “{word.example.en}”
                      </p>
                      <p className="text-caption font-normal text-muted-foreground md:text-small">
                        {word.example.zh}
                      </p>
                    </div>
                    <SpeechButton
                      speaking={activeKey === exampleKey && isSpeaking}
                      onSpeak={() => handleSpeak(exampleKey, word.example.en)}
                      ariaLabel={`朗读例句：${word.example.en}`}
                      variant="secondary"
                      size="icon-sm"
                    />
                  </div>
                </div>
              </div>
            </div>
          </Card>
        )
      })}
    </section>
  )
}
