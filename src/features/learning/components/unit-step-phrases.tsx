import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { SpeechButton } from '@/features/learning/components/speech-button'
import { StepHeading } from '@/features/learning/components/step-heading'
import { useSpeechSynthesis } from '@/hooks/use-speech-synthesis'
import { toast } from '@/lib/toast'
import type { SceneUnit } from '@/types/content'

/** Step 3 常用短语学习：短语、中文解释、使用方式与对话示例 */
export function UnitStepPhrases({ unit }: { unit: SceneUnit }) {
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
    <section className="flex flex-col gap-4" aria-label="常用短语学习">
      <StepHeading
        step={3}
        title="常用短语学习"
        meta={`共 ${unit.phrases.length} 个常用表达`}
        description="记住这些母语者常用的表达，留意它们在真实对话里怎么用；可以跟读发音加深印象。"
      />

      {!supported && (
        <p className="px-1 text-caption font-normal text-muted-foreground">
          当前浏览器不支持语音朗读，建议使用 Chrome 或 Edge 浏览器。
        </p>
      )}

      {unit.phrases.map((phrase, index) => {
        const key = `phrase:${unit.id}:${index}`
        return (
          <Card
            key={`${phrase.en}-${index}`}
            className="animate-sr-fade-up gap-0 py-0"
            style={{ animationDelay: `${Math.min(index, 5) * 50}ms` }}
          >
            <div className="flex items-start gap-3.5 p-4 md:p-5">
              <span
                aria-hidden="true"
                className="flex size-9 shrink-0 items-center justify-center rounded-2xl bg-primary-soft text-caption font-semibold tabular-nums text-primary-hover"
              >
                {String(index + 1).padStart(2, '0')}
              </span>

              <div className="flex min-w-0 flex-1 flex-col gap-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex min-w-0 flex-col gap-1">
                    <h3 className="text-h3 break-words text-foreground md:text-[1.0625rem]">
                      {phrase.en}
                    </h3>
                    <p className="text-body text-muted-foreground">{phrase.zh}</p>
                  </div>
                  <SpeechButton
                    speaking={activeKey === key && isSpeaking}
                    onSpeak={() => handleSpeak(key, phrase.en)}
                    ariaLabel={`朗读短语：${phrase.en}`}
                    variant="secondary"
                    size="icon-sm"
                  />
                </div>

                <div className="flex flex-col gap-1 rounded-xl border border-border bg-muted/40 p-3">
                  <span className="text-caption font-medium text-honey-foreground">怎么用</span>
                  <p className="text-small text-foreground">{phrase.usage}</p>
                </div>

                {phrase.exampleEn && (
                  <div className="border-l-2 border-primary/30 pl-3">
                    <p className="text-small font-medium text-foreground">“{phrase.exampleEn}”</p>
                    {phrase.exampleZh && (
                      <p className="mt-0.5 text-caption font-normal text-muted-foreground">
                        {phrase.exampleZh}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </Card>
        )
      })}
    </section>
  )
}
