import { ArrowRight, BookOpen, Clock, Lightbulb, Play, Target, Users } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { SceneGlyph } from '@/features/scenarios/components/scene-glyph'
import { getCategoryVisual } from '@/features/scenarios/scene-visuals'
import { formatSimulationDateTime } from '@/features/simulation/simulation-format'
import { assetUrl } from '@/lib/asset-url'
import { cn } from '@/lib/utils'
import { formatSimulationDuration } from '@/services/simulation'
import type { SimulationPageData } from '@/types/simulation'

interface SimulationIntroProps {
  data: SimulationPageData
  onStart: () => void
  starting: boolean
}

const FLOW_STEPS = [
  {
    title: '认识场景与人物',
    description: '先看交流背景、学习目标和对话角色的身份。',
  },
  {
    title: '逐轮阅读连续对话',
    description: '同一场景的对话会逐轮展开，英文和中文默认显示，可逐句或整轮播放。',
  },
  {
    title: '完成选择与填空',
    description: '每轮根据上面的对话作答；提交后立即显示对错、正确答案和讲解。',
  },
  {
    title: '查看成绩与涉及单词',
    description: '全部完成后查看正确率、用时，以及本次涉及的学习单词。',
  },
]

/** 模拟开始前：场景背景、人物身份、涉及单词与流程说明 */
export function SimulationIntro({ data, onStart, starting }: SimulationIntroProps) {
  const { scene, unit, involvedWords, latestCompletedAttempt } = data
  const rounds = unit.simulation.rounds
  const choiceCount = rounds.filter((round) => round.question.kind === 'choice').length
  const fillCount = rounds.length - choiceCount
  const cover = unit.intro.image ?? scene.coverImage
  const visual = getCategoryVisual(scene.categoryId)
  const title = unit.titleZh ?? unit.title

  return (
    <div className="flex flex-col gap-4">
      <Card className="animate-sr-fade-up gap-0 overflow-hidden py-0">
        <div className="grid lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]">
          <div className="relative min-h-[210px] overflow-hidden bg-muted md:min-h-[280px] lg:min-h-full">
            {cover ? (
              <>
                <img
                  src={assetUrl(cover)}
                  alt={`${scene.nameZh}场景插画`}
                  className="absolute inset-0 size-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#2f2822]/70 via-[#2f2822]/15 to-transparent"
                />
              </>
            ) : (
              <div
                className="absolute inset-0 flex items-center justify-center"
                style={{
                  background: `linear-gradient(140deg, ${visual.softColor}, #fff 55%, ${visual.tint})`,
                }}
              >
                <span
                  className="flex size-20 items-center justify-center rounded-[1.75rem] shadow-card"
                  style={{ backgroundColor: visual.softColor, color: visual.color }}
                >
                  <SceneGlyph sceneId={scene.id} className="size-10" aria-hidden="true" />
                </span>
              </div>
            )}

            <div className="absolute top-4 left-4 flex flex-wrap gap-2">
              <Badge variant="honey" dot className="shadow-xs">
                情景模拟
              </Badge>
              <Badge variant="neutral" className="bg-card/85 shadow-xs backdrop-blur-sm">
                第 {data.unitIndex + 1} / {data.unitTotal} 个单元
              </Badge>
            </div>
            <div className="absolute right-4 bottom-4 left-4">
              <p className="text-caption font-normal text-white/85">
                {data.categoryName} · {scene.name}
              </p>
              <p className="text-h3 text-white drop-shadow-xs">{scene.nameZh}</p>
            </div>
          </div>

          <div className="flex flex-col gap-4 p-5 md:p-6">
            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <h2 className="text-h2 text-foreground">{title}</h2>
                <span className="text-small text-muted-foreground">{unit.title}</span>
              </div>
              <p className="text-body font-medium text-primary-hover">{unit.simulation.title}</p>
              <p className="text-body text-muted-foreground">{unit.intro.background}</p>
            </div>

            <div className="flex flex-col gap-1.5 rounded-2xl border border-border bg-muted/30 p-3.5">
              <span className="inline-flex items-center gap-1.5 text-caption font-medium text-muted-foreground">
                <Target className="size-3.5 text-primary-hover" aria-hidden="true" />
                学习目标
              </span>
              <p className="text-small text-foreground">{unit.intro.objective}</p>
            </div>

            <div className="flex flex-wrap gap-2">
              <span className="rounded-full bg-primary-soft px-3 py-1 text-caption font-medium text-primary-hover">
                {rounds.length} 轮连续对话
              </span>
              {choiceCount > 0 && (
                <span className="rounded-full bg-honey-soft px-3 py-1 text-caption font-medium text-honey-foreground">
                  选择题 {choiceCount} 题
                </span>
              )}
              {fillCount > 0 && (
                <span className="rounded-full bg-info-soft px-3 py-1 text-caption font-medium text-info">
                  填空题 {fillCount} 题
                </span>
              )}
              <span className="rounded-full bg-muted px-3 py-1 text-caption font-medium text-muted-foreground">
                支持逐句与整轮语音播放
              </span>
            </div>

            {latestCompletedAttempt && (
              <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-honey/40 bg-honey-soft/50 px-3.5 py-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-card text-honey-foreground shadow-xs"
                    aria-hidden="true"
                  >
                    <Clock className="size-4" />
                  </span>
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-small font-medium text-foreground">
                      上次模拟：{latestCompletedAttempt.accuracy}% · 答对{' '}
                      {latestCompletedAttempt.correctCount}/{latestCompletedAttempt.totalQuestions}
                    </span>
                    <span className="text-caption font-normal text-muted-foreground">
                      完成于{' '}
                      {formatSimulationDateTime(
                        latestCompletedAttempt.completedAt ?? latestCompletedAttempt.updatedAt,
                      )}{' '}
                      · 用时 {formatSimulationDuration(latestCompletedAttempt.durationSeconds)}
                    </span>
                  </div>
                </div>
                <Badge variant="honey">已练 {data.completedAttemptCount} 次</Badge>
              </div>
            )}

            <div className="mt-auto flex flex-col gap-2 pt-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <Button
                  type="button"
                  size="lg"
                  onClick={onStart}
                  loading={starting}
                  disabled={starting}
                  className="w-full sm:w-auto"
                >
                  {!starting && <Play aria-hidden="true" />}
                  {latestCompletedAttempt ? '再练一次' : '开始情景模拟'}
                  {!starting && <ArrowRight aria-hidden="true" />}
                </Button>
                <span className="text-caption font-normal text-muted-foreground">
                  开始后按答题进度自动保存，刷新页面可以继续
                </span>
              </div>
              <p className="text-caption font-normal text-muted-foreground">
                题目、对话和反馈全部来自已精编内容；独立模拟成绩只作为练习记录，不会改变单元学习进度和单词掌握状态。
              </p>
            </div>
          </div>
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="animate-sr-fade-up gap-0 py-0" style={{ animationDelay: '60ms' }}>
          <div className="flex flex-col gap-3.5 p-4 md:p-5">
            <div className="flex items-start gap-2.5">
              <span
                className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary-hover"
                aria-hidden="true"
              >
                <Users className="size-4" />
              </span>
              <div className="flex min-w-0 flex-col gap-0.5">
                <h3 className="text-h4 text-foreground">对话人物</h3>
                <p className="text-small text-muted-foreground">
                  先认识这次交流里的角色，对话会按他们的身份自然展开。
                </p>
              </div>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2">
              {unit.intro.roles.map((role, index) => (
                <div
                  key={role.name}
                  className="flex items-start gap-3 rounded-2xl border border-border bg-muted/25 p-3.5"
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      'flex size-9 shrink-0 items-center justify-center rounded-xl text-small font-semibold',
                      index === 0
                        ? 'bg-primary-soft text-primary-hover'
                        : 'bg-honey-soft text-honey-foreground',
                    )}
                  >
                    {role.name.trim().slice(0, 1).toUpperCase()}
                  </span>
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-body font-semibold text-foreground">{role.name}</span>
                    <span className="text-caption font-normal text-muted-foreground">
                      {role.identity}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>

        <Card className="animate-sr-fade-up gap-0 py-0" style={{ animationDelay: '90ms' }}>
          <div className="flex flex-col gap-3.5 p-4 md:p-5">
            <div className="flex items-start gap-2.5">
              <span
                className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-honey-soft text-honey-foreground"
                aria-hidden="true"
              >
                <BookOpen className="size-4" />
              </span>
              <div className="flex min-w-0 flex-col gap-0.5">
                <h3 className="text-h4 text-foreground">本次涉及的学习单词</h3>
                <p className="text-small text-muted-foreground">
                  模拟中会用到的重点词，全部完成后也会汇总在成绩页。
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {involvedWords.map((word) => (
                <span
                  key={word.id}
                  className="inline-flex items-baseline gap-1.5 rounded-full border border-border bg-muted/30 px-3 py-1"
                >
                  <span className="text-small font-medium text-foreground">{word.text}</span>
                  <span className="text-caption font-normal text-muted-foreground">
                    {word.phonetic}
                  </span>
                </span>
              ))}
            </div>

            <p className="text-caption font-normal text-muted-foreground">
              独立模拟只记录和展示这些单词，不会自动修改掌握状态；需要复习或调整掌握程度，可以到单词学习或间隔复习中完成。
            </p>
          </div>
        </Card>
      </div>

      <Card className="animate-sr-fade-up gap-0 py-0" style={{ animationDelay: '120ms' }}>
        <div className="flex flex-col gap-3.5 p-4 md:p-5">
          <div className="flex items-center gap-2">
            <Lightbulb className="size-4 text-honey-foreground" aria-hidden="true" />
            <h3 className="text-h4 text-foreground">这次模拟怎么进行？</h3>
          </div>
          <ol className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {FLOW_STEPS.map((step, index) => (
              <li
                key={step.title}
                className="flex flex-col gap-1.5 rounded-2xl border border-border bg-muted/25 p-3.5"
              >
                <span
                  className="flex size-6 items-center justify-center rounded-lg bg-card text-caption font-semibold text-primary-hover shadow-xs"
                  aria-hidden="true"
                >
                  {index + 1}
                </span>
                <p className="text-small font-medium text-foreground">{step.title}</p>
                <p className="text-caption font-normal leading-relaxed text-muted-foreground">
                  {step.description}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </Card>
    </div>
  )
}
