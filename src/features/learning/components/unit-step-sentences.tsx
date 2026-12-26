import { useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { SpeechButton } from '@/features/learning/components/speech-button'
import { StepHeading } from '@/features/learning/components/step-heading'
import { useSpeechSynthesis } from '@/hooks/use-speech-synthesis'
import { toast } from '@/lib/toast'
import type { SceneUnit } from '@/types/content'

/** Step 4 完整句子学习：完整句子、中文翻译、适用语境与朗读 */
export function UnitStepSentences({ unit }: { unit: SceneUnit }) {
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
    <section className="flex flex-col gap-4" aria-label="完整句子学习">
      <StepHeading
        step={4}
        title="完整句子学习"
        meta={`共 ${unit.sentences.length} 个完整句子`}
        description="先看适用语境，再播放句子发音跟读；把这些句子放进对话里，下一步就能用上。"
      />

      {!supported && (
        <p className="px-1 text-caption font-normal text-muted-foreground">
          当前浏览器不支持语音朗读，建议使用 Chrome 或 Edge 浏览器。
        </p>
      )}

      {unit.sentences.map((sentence, index) => {
        const key = `sentence:${unit.id}:${index}`
        return (
          <Card
            key={`${sentence.en}-${index}`}
            className="animate-sr-fade-up gap-0 py-0"
            style={{ animationDelay: `${Math.min(index, 5) * 50}ms` }}
          >
            <div className="flex flex-col gap-3 p-4 md:p-5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="honey" dot>
                  适用语境
                </Badge>
                <span className="text-caption font-normal tabular-nums text-muted-foreground">
                  句子 {index + 1} / {unit.sentences.length}
                </span>
              </div>

              <p className="text-small text-muted-foreground">{sentence.context}</p>

              <div className="flex flex-col gap-3 rounded-2xl border border-border bg-muted/30 p-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex min-w-0 flex-col gap-1.5">
                  <p className="text-[1.0625rem] leading-7 font-medium break-words text-foreground md:text-[1.1875rem] md:leading-8">
                    “{sentence.en}”
                  </p>
                  <p className="text-small text-muted-foreground md:text-body">{sentence.zh}</p>
                </div>
                <SpeechButton
                  speaking={activeKey === key && isSpeaking}
                  onSpeak={() => handleSpeak(key, sentence.en)}
                  ariaLabel={`朗读句子：${sentence.en}`}
                  label="朗读"
                  variant="secondary"
                  size="sm"
                  className="w-fit"
                />
              </div>
            </div>
          </Card>
        )
      })}
    </section>
  )
}
