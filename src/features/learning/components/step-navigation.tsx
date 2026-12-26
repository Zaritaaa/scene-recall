import { ArrowRight, CheckCircle2, ChevronLeft, ListChecks } from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { canAdvanceFromStep } from '@/services/scenario'
import { UNIT_STEP_COUNT } from '@/types/progress'
import type { UnitLearningData } from '@/types/scenario'

interface StepNavigationProps {
  data: UnitLearningData
  pending: 'prev' | 'next' | null
  onPrev: () => void
  onNext: () => void
}

function getNextLabel(step: number): string {
  if (step === 4) return '进入情景模拟'
  if (step === 5) return '进入学习总结'
  return '下一步'
}

function getHint(step: number, canNext: boolean): string {
  switch (step) {
    case 1:
      return '看完场景背景和学习目标后，继续认识本单元的核心单词。'
    case 2:
      return '收藏的单词会同步到「我的单词本」；同一天重复操作不会重复计入今日学习。'
    case 3:
      return '记住这些常用表达，下一步把它们放进完整句子里。'
    case 4:
      return '跟着朗读熟悉句子，准备好后进入情景模拟实战。'
    case 5:
      return canNext
        ? '模拟已完成，进入学习总结查看本次收获。'
        : '完成全部模拟题后，即可进入学习总结。'
    default:
      return ''
  }
}

/** 单元学习底部导航：上一步 / 下一步，步骤 6 提供返回场景与进入下一单元 */
export function StepNavigation({ data, pending, onPrev, onNext }: StepNavigationProps) {
  const step = Math.min(Math.max(Math.trunc(data.progress.currentStep), 1), UNIT_STEP_COUNT)
  const stickyWrapper = 'sticky bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-20 md:bottom-5'

  if (step === UNIT_STEP_COUNT) {
    return (
      <div className={stickyWrapper}>
        <div className="rounded-2xl border border-border/80 bg-card/90 p-3 shadow-md backdrop-blur-xl md:p-4">
          <div className="flex flex-col gap-2.5">
            <p className="flex items-start gap-2 px-1 text-caption font-normal text-muted-foreground md:text-small">
              <CheckCircle2
                className="mt-0.5 size-3.5 shrink-0 text-success md:size-4"
                aria-hidden="true"
              />
              本单元已完成，学习记录已计入今日统计。可以继续下一单元，也可以随时回来复习。
            </p>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                className="h-11 shrink-0 md:h-12"
                onClick={onPrev}
                disabled={pending !== null}
                loading={pending === 'prev'}
              >
                {pending !== 'prev' && <ChevronLeft aria-hidden="true" />}
                上一步
              </Button>
              {data.nextUnitId ? (
                <>
                  <Button asChild className="h-11 flex-1 md:h-12 md:min-w-40 md:flex-none">
                    <Link to={`/scenarios/${data.scene.id}/units/${data.nextUnitId}`}>
                      继续下一单元
                      <ArrowRight aria-hidden="true" />
                    </Link>
                  </Button>
                  <Button asChild variant="ghost" className="hidden h-11 md:inline-flex md:h-12">
                    <Link to={`/scenarios/${data.scene.id}`}>返回场景详情</Link>
                  </Button>
                </>
              ) : (
                <Button asChild className="h-11 flex-1 md:h-12 md:min-w-40 md:flex-none">
                  <Link to={`/scenarios/${data.scene.id}`}>
                    完成，返回场景
                    <ArrowRight aria-hidden="true" />
                  </Link>
                </Button>
              )}
            </div>
            {data.nextUnitId && (
              <Link
                to={`/scenarios/${data.scene.id}`}
                className="inline-flex w-fit items-center gap-1 self-start rounded-sm px-1 text-caption font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/30 focus-visible:outline-none md:hidden"
              >
                返回场景详情
              </Link>
            )}
          </div>
        </div>
      </div>
    )
  }

  const canNext = canAdvanceFromStep(data.progress, step)

  return (
    <div className={stickyWrapper}>
      <div className="rounded-2xl border border-border/80 bg-card/90 p-3 shadow-md backdrop-blur-xl md:p-4">
        <div className="flex flex-col gap-2.5">
          <p className="flex items-start gap-2 px-1 text-caption font-normal text-muted-foreground md:text-small">
            <ListChecks
              className="mt-0.5 size-3.5 shrink-0 text-primary-hover md:size-4"
              aria-hidden="true"
            />
            {getHint(step, canNext)}
          </p>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              className="h-11 shrink-0 md:h-12"
              onClick={onPrev}
              disabled={step <= 1 || pending !== null}
              loading={pending === 'prev'}
            >
              {pending !== 'prev' && <ChevronLeft aria-hidden="true" />}
              上一步
            </Button>
            <Button
              type="button"
              className="h-11 flex-1 md:h-12 md:min-w-40 md:flex-none"
              onClick={onNext}
              disabled={!canNext || pending !== null}
              loading={pending === 'next'}
            >
              {getNextLabel(step)}
              {pending !== 'next' && <ArrowRight aria-hidden="true" />}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
