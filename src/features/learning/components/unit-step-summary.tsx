import { BookOpen, CheckCircle2, Lightbulb, MessagesSquare, Quote, Trophy } from 'lucide-react'
import { ProgressBar } from '@/components/common/progress-bar'
import { ProgressRing } from '@/components/common/progress-ring'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { WordStatusBadge } from '@/features/vocabulary/components/word-status-badge'
import { cn } from '@/lib/utils'
import type { UnitLearningData } from '@/types/scenario'

/** Step 6 学习总结：模拟正确率、词汇掌握情况、内容回顾与场景完成进度 */
export function UnitStepSummary({ data }: { data: UnitLearningData }) {
  const { scene, unit, words, progress, summary } = data
  const simulationVariant: 'default' | 'honey' | 'success' =
    summary.simulationPercent === null
      ? 'default'
      : summary.simulationPercent >= 80
        ? 'success'
        : summary.simulationPercent >= 60
          ? 'honey'
          : 'default'

  const overviewItems = [
    {
      label: '已掌握',
      value: summary.masteredWords.length,
      hint: '基本掌握 + 已掌握',
      dotClass: 'bg-success',
    },
    {
      label: '待复习',
      value: summary.dueWords.length,
      hint: '已到复习时间',
      dotClass: 'bg-warning',
    },
    {
      label: '学习中',
      value: summary.learningWords.length,
      hint: '已学习，未到复习时间',
      dotClass: 'bg-info',
    },
    {
      label: '未学习',
      value: summary.newWords.length,
      hint: '还没有学习记录',
      dotClass: 'bg-border-strong',
    },
  ]

  return (
    <section className="flex flex-col gap-4" aria-label="学习总结">
      <Card className="animate-sr-scale-in gap-0 overflow-hidden py-0">
        <div className="flex flex-col gap-5 bg-gradient-to-br from-honey-soft/85 via-card to-primary-soft/55 p-4 md:p-6">
          <div className="flex flex-col items-center gap-4 text-center md:flex-row md:items-start md:gap-5 md:text-left">
            <span className="animate-sr-pop flex size-16 shrink-0 items-center justify-center rounded-3xl bg-success text-white shadow-md">
              <CheckCircle2 className="size-8" aria-hidden="true" />
            </span>
            <div className="flex min-w-0 flex-1 flex-col items-center gap-1.5 md:items-start">
              <div className="flex flex-wrap items-center justify-center gap-2 md:justify-start">
                <Badge variant="success" dot>
                  单元已完成
                </Badge>
                <span className="text-caption font-normal text-muted-foreground">
                  Step 6 · 学习总结 · 第 {data.unitIndex + 1} / {data.unitTotal} 单元
                </span>
              </div>
              <h2 className="text-h2 text-foreground">
                「{unit.titleZh ?? unit.title}」学习完成！
              </h2>
              <p className="max-w-2xl text-small text-muted-foreground md:text-body">
                {summary.sceneCompleted
                  ? `你已经走完${scene.nameZh}全部 ${summary.sceneTotalUnits} 个单元，场景探索完成。`
                  : `已完成${scene.nameZh} ${summary.sceneCompletedUnits} / ${summary.sceneTotalUnits} 个单元，继续保持。`}
                本次学习记录已保存到当前浏览器，可以在「我的学习」里查看累计数据。
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-border/70 bg-card/85 p-3.5 md:p-4">
            <ProgressBar
              value={summary.sceneCompletedUnits}
              max={summary.sceneTotalUnits}
              label={`${scene.nameZh}场景进度`}
              valueText={`已完成 ${summary.sceneCompletedUnits} / ${summary.sceneTotalUnits} 个单元 · ${summary.sceneProgressPercent}%`}
              variant={summary.sceneCompleted ? 'success' : 'default'}
              size="md"
              aria-label={`${scene.nameZh}场景完成进度`}
            />
          </div>
        </div>
      </Card>

      <div className="grid gap-3.5 md:grid-cols-2">
        <Card className="animate-sr-fade-up gap-0 py-0">
          <div className="flex flex-col gap-4 p-4 md:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-h4 text-foreground">
                <Trophy className="size-4 text-honey-foreground" aria-hidden="true" />
                本次模拟正确率
              </h3>
              <Badge variant="honey" dot>
                {unit.simulation.title}
              </Badge>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              {summary.simulationPercent !== null ? (
                <ProgressRing
                  value={summary.simulationPercent}
                  size={96}
                  strokeWidth={9}
                  variant={simulationVariant}
                  aria-label={`本次模拟正确率 ${summary.simulationPercent}%`}
                >
                  <span className="text-h2 tabular-nums text-foreground">
                    {summary.simulationPercent}%
                  </span>
                </ProgressRing>
              ) : (
                <span className="flex size-24 shrink-0 items-center justify-center rounded-full bg-muted text-h3 text-muted-foreground">
                  —
                </span>
              )}
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <p className="text-h3 text-foreground">
                  答对 {summary.simulationCorrect} / {summary.simulationTotal} 题
                </p>
                <p className="text-small text-muted-foreground">
                  {progress.attempts > 0
                    ? `已练习 ${progress.attempts} 次，最佳成绩 ${progress.bestSimulationScore ?? summary.simulationPercent ?? 0}%。`
                    : '完成模拟后会显示练习次数与最佳成绩。'}
                </p>
                <p className="text-caption font-normal text-muted-foreground">
                  正确率仅作为练习反馈，不决定是否通过。
                </p>
              </div>
            </div>
          </div>
        </Card>

        <Card className="animate-sr-fade-up gap-0 py-0" style={{ animationDelay: '50ms' }}>
          <div className="flex flex-col gap-3.5 p-4 md:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-h4 text-foreground">本单元词汇掌握概览</h3>
              <span className="text-caption font-normal tabular-nums text-muted-foreground">
                共 {words.length} 个单词
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {overviewItems.map((item) => (
                <div
                  key={item.label}
                  className="flex flex-col gap-1 rounded-2xl border border-border bg-muted/20 px-3 py-2.5"
                >
                  <span className="flex items-center gap-1.5 text-caption font-medium text-foreground">
                    <span
                      aria-hidden="true"
                      className={cn('size-2 shrink-0 rounded-full', item.dotClass)}
                    />
                    {item.label}
                  </span>
                  <span className="flex items-baseline gap-1">
                    <span
                      className={cn(
                        'text-[1.5rem] leading-8 font-semibold tabular-nums',
                        item.value > 0 ? 'text-foreground' : 'text-muted-foreground/70',
                      )}
                    >
                      {item.value}
                    </span>
                    <span className="text-caption font-normal text-muted-foreground">个单词</span>
                  </span>
                  <span className="text-caption font-normal text-muted-foreground">
                    {item.hint}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      <div className="grid gap-3.5 md:grid-cols-2">
        <Card className="animate-sr-fade-up gap-0 py-0" style={{ animationDelay: '80ms' }}>
          <div className="flex flex-col gap-3 p-4 md:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-h4 text-foreground">已掌握词汇</h3>
              <span className="text-caption font-normal tabular-nums text-muted-foreground">
                {summary.masteredWords.length} 个
              </span>
            </div>
            {summary.masteredWords.length === 0 ? (
              <p className="rounded-xl border border-dashed border-border bg-muted/25 px-3.5 py-4 text-small text-muted-foreground">
                本单元暂时还没有已掌握的单词。已掌握包含「基本掌握」和「已掌握」，可以在词书学习里标记掌握程度，或在「我的单词本」里查看。
              </p>
            ) : (
              <ul className="flex flex-col gap-2">
                {summary.masteredWords.map((word) => (
                  <li
                    key={word.wordId}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-muted/25 px-3.5 py-2.5"
                  >
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <span className="text-body font-medium text-foreground">{word.text}</span>
                      <span className="text-caption font-normal text-muted-foreground">
                        {word.sense}
                      </span>
                    </div>
                    <WordStatusBadge status={word.displayStatus} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Card>

        <Card className="animate-sr-fade-up gap-0 py-0" style={{ animationDelay: '110ms' }}>
          <div className="flex flex-col gap-3 p-4 md:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-h4 text-foreground">待复习词汇</h3>
              <span className="text-caption font-normal tabular-nums text-muted-foreground">
                {summary.dueWords.length} 个
              </span>
            </div>
            {summary.dueWords.length === 0 ? (
              <p className="rounded-xl border border-dashed border-border bg-muted/25 px-3.5 py-4 text-small text-muted-foreground">
                本单元暂时没有到期的待复习单词。达到下次复习时间的单词会出现在这里，并同步到「我的单词本」的待复习筛选。
              </p>
            ) : (
              <>
                <ul className="flex flex-col gap-2">
                  {summary.dueWords.map((word) => (
                    <li
                      key={word.wordId}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-muted/25 px-3.5 py-2.5"
                    >
                      <div className="flex min-w-0 flex-col gap-0.5">
                        <span className="text-body font-medium text-foreground">{word.text}</span>
                        <span className="text-caption font-normal text-muted-foreground">
                          {word.sense}
                        </span>
                      </div>
                      <WordStatusBadge status={word.displayStatus} />
                    </li>
                  ))}
                </ul>
                <p className="text-caption font-normal text-muted-foreground">
                  这些单词已经到复习时间，可以回到单词步骤或「我的单词本」里再回顾一遍。
                </p>
              </>
            )}
          </div>
        </Card>
      </div>

      <div className="flex flex-col gap-3">
        <h3 className="px-1 text-h3 text-foreground">本次学习回顾</h3>
        <div className="grid gap-3.5 lg:grid-cols-2">
          <Card className="animate-sr-fade-up gap-0 py-0" style={{ animationDelay: '140ms' }}>
            <div className="flex flex-col gap-3.5 p-4 md:p-5">
              <div className="flex items-center gap-2">
                <BookOpen className="size-4 text-primary-hover" aria-hidden="true" />
                <h4 className="text-h4 text-foreground">核心单词</h4>
                <span className="text-caption font-normal tabular-nums text-muted-foreground">
                  · {words.length} 个
                </span>
              </div>
              <ul className="flex flex-col gap-3">
                {words.map((word) => (
                  <li
                    key={word.wordId}
                    className="flex flex-col gap-1 border-b border-border pb-3 last:border-0 last:pb-0"
                  >
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="text-body font-semibold text-foreground">{word.text}</span>
                      <span className="text-caption font-normal text-muted-foreground">
                        {word.phonetic}
                      </span>
                      <WordStatusBadge status={word.displayStatus} className="ml-auto" />
                    </div>
                    <p className="text-small text-foreground">{word.sense}</p>
                    <p className="text-caption font-normal text-muted-foreground">
                      “{word.example.en}” · {word.example.zh}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </Card>

          <div className="flex flex-col gap-3.5">
            <Card className="animate-sr-fade-up gap-0 py-0" style={{ animationDelay: '170ms' }}>
              <div className="flex flex-col gap-3 p-4 md:p-5">
                <div className="flex items-center gap-2">
                  <MessagesSquare className="size-4 text-primary-hover" aria-hidden="true" />
                  <h4 className="text-h4 text-foreground">常用短语</h4>
                  <span className="text-caption font-normal tabular-nums text-muted-foreground">
                    · {summary.phraseCount} 个
                  </span>
                </div>
                <ul className="flex flex-col gap-2.5">
                  {unit.phrases.map((phrase, index) => (
                    <li
                      key={`${phrase.en}-${index}`}
                      className="flex flex-col gap-0.5 border-b border-border pb-2.5 last:border-0 last:pb-0"
                    >
                      <p className="text-small font-medium text-foreground">{phrase.en}</p>
                      <p className="text-caption font-normal text-muted-foreground">{phrase.zh}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </Card>

            <Card className="animate-sr-fade-up gap-0 py-0" style={{ animationDelay: '200ms' }}>
              <div className="flex flex-col gap-3 p-4 md:p-5">
                <div className="flex items-center gap-2">
                  <Quote className="size-4 text-primary-hover" aria-hidden="true" />
                  <h4 className="text-h4 text-foreground">完整句子</h4>
                  <span className="text-caption font-normal tabular-nums text-muted-foreground">
                    · {summary.sentenceCount} 句
                  </span>
                </div>
                <ul className="flex flex-col gap-2.5">
                  {unit.sentences.map((sentence, index) => (
                    <li
                      key={`${sentence.en}-${index}`}
                      className="flex flex-col gap-0.5 border-b border-border pb-2.5 last:border-0 last:pb-0"
                    >
                      <p className="text-small font-medium text-foreground">“{sentence.en}”</p>
                      <p className="text-caption font-normal text-muted-foreground">
                        {sentence.zh}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            </Card>
          </div>
        </div>
      </div>

      <p className="flex items-start gap-2 px-1 text-caption font-normal text-muted-foreground">
        <Lightbulb className="mt-0.5 size-3.5 shrink-0 text-honey-foreground" aria-hidden="true" />
        <span>
          当前为游客模式，学习进度只保存在这台设备的浏览器里。清除浏览器数据或更换设备后记录会丢失，请留意保存。
        </span>
      </p>
    </section>
  )
}
