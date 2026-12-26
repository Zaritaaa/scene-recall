import { ArrowRight, BookOpen, Check, MessageCircle } from 'lucide-react'
import { Link } from 'react-router'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { UnitStatusBadge } from '@/features/scenarios/components/scene-status-badge'
import { UNIT_STEP_COUNT } from '@/types/progress'
import type { SceneUnitItem } from '@/types/scenario'

interface SceneUnitCardProps {
  sceneId: string
  item: SceneUnitItem
  index: number
}

/** 场景详情里的单元卡片：主体进入单元学习，右侧提供独立的情景模拟入口 */
export function SceneUnitCard({ sceneId, item, index }: SceneUnitCardProps) {
  const { unit } = item
  const isCompleted = item.status === 'completed'
  const isInProgress = item.status === 'in_progress'
  const actionLabel = isCompleted ? '复习' : isInProgress ? '继续学习' : '开始学习'
  const orderLabel = String(index + 1).padStart(2, '0')

  return (
    <Card
      variant="interactive"
      className={
        item.isRecommended
          ? 'gap-0 border-primary/30 bg-gradient-to-r from-honey-soft/70 via-card to-card py-0'
          : 'gap-0 py-0'
      }
    >
      <div className="flex flex-col gap-3 p-4 md:flex-row md:items-center md:gap-4 md:p-5">
        <Link
          to={`/scenarios/${sceneId}/units/${unit.id}`}
          aria-label={`${unit.titleZh ?? unit.title}，${isCompleted ? '已完成' : isInProgress ? '学习中' : '未开始'}，${actionLabel}`}
          className="group/main flex min-w-0 flex-1 flex-col gap-4 rounded-2xl outline-none focus-visible:ring-3 focus-visible:ring-ring/35 md:flex-row md:items-center"
        >
          <div className="flex min-w-0 flex-1 items-start gap-3.5 md:items-center">
            <span
              className={
                isCompleted
                  ? 'flex size-11 shrink-0 items-center justify-center rounded-2xl bg-success-soft text-success'
                  : isInProgress
                    ? 'flex size-11 shrink-0 items-center justify-center rounded-2xl bg-info-soft text-h4 tabular-nums text-info'
                    : item.isRecommended
                      ? 'flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary text-h4 tabular-nums text-primary-foreground shadow-xs'
                      : 'flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary-soft text-h4 tabular-nums text-primary-hover'
              }
              aria-hidden="true"
            >
              {isCompleted ? <Check className="size-5" /> : orderLabel}
            </span>

            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
                <h3 className="text-h3 text-foreground">{unit.titleZh ?? unit.title}</h3>
                <span className="text-small text-muted-foreground">{unit.title}</span>
                <UnitStatusBadge status={item.status} />
                {item.isRecommended && (
                  <Badge variant="default" className="bg-primary-soft text-primary-hover">
                    推荐下一单元
                  </Badge>
                )}
              </div>

              <p className="line-clamp-2 text-small text-muted-foreground">
                {unit.intro.objective}
              </p>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-caption font-normal text-muted-foreground">
                <span className="inline-flex items-center gap-1">
                  <BookOpen className="size-3.5" aria-hidden="true" />
                  核心单词 {unit.words.length}
                </span>
                <span>常用短语 {unit.phrases.length}</span>
                <span>完整句子 {unit.sentences.length}</span>
                <span>模拟 {unit.simulation.rounds.length} 题</span>
                {item.attempts > 0 && item.bestSimulationScore !== null && (
                  <span className="text-honey-foreground">
                    模拟最佳 {item.bestSimulationScore}% · 已练 {item.attempts} 次
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center justify-end gap-2">
            {isInProgress && (
              <span className="text-caption font-normal tabular-nums text-muted-foreground">
                第 {item.currentStep} / {UNIT_STEP_COUNT} 步
              </span>
            )}
            <span
              className={
                isCompleted
                  ? 'inline-flex h-9 items-center gap-1.5 rounded-md border border-border-strong bg-card px-4 text-small font-medium text-foreground transition-colors group-hover/main:bg-primary-soft/50'
                  : 'inline-flex h-9 items-center gap-1.5 rounded-md bg-primary px-4 text-small font-medium text-primary-foreground transition-colors group-hover/main:bg-primary-hover'
              }
            >
              {actionLabel}
              <ArrowRight
                className="size-4 transition-transform duration-200 group-hover/main:translate-x-0.5"
                aria-hidden="true"
              />
            </span>
          </div>
        </Link>

        <Link
          to={`/simulation/${sceneId}/${unit.id}`}
          aria-label={`${unit.titleZh ?? unit.title}，情景模拟，共 ${unit.simulation.rounds.length} 题`}
          className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 self-stretch rounded-md border border-border-strong bg-card px-4 text-small font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-primary-soft/50 focus-visible:ring-3 focus-visible:ring-ring/35 focus-visible:outline-none md:self-center"
        >
          <MessageCircle className="size-4 text-primary-hover" aria-hidden="true" />
          情景模拟
        </Link>
      </div>
    </Card>
  )
}
