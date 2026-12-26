import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'
import { UNIT_STEP_META, getUnitStepMeta } from '@/services/scenario'
import { UNIT_STEP_COUNT } from '@/types/progress'

interface UnitStepperProps {
  currentStep: number
  completedSteps: number[]
}

/** 六步学习进度条：移动端显示当前步骤摘要 + 序号，桌面端显示步骤简称 */
export function UnitStepper({ currentStep, completedSteps }: UnitStepperProps) {
  const clampedStep = Math.min(Math.max(Math.trunc(currentStep), 1), UNIT_STEP_COUNT)
  const currentMeta = getUnitStepMeta(clampedStep)
  const completedSet = new Set(completedSteps)

  return (
    <nav
      aria-label="场景学习步骤"
      className="rounded-2xl border border-border/80 bg-card/85 p-2 shadow-card backdrop-blur-xl"
    >
      <div className="mb-1.5 flex items-center justify-between gap-2 px-1.5 sm:hidden">
        <span className="text-caption font-medium text-foreground">
          第 {clampedStep} 步 / {UNIT_STEP_COUNT} · {currentMeta.name}
        </span>
        <span className="text-caption font-normal tabular-nums text-muted-foreground">
          已完成 {completedSet.size} / {UNIT_STEP_COUNT}
        </span>
      </div>

      <ol className="grid grid-cols-6 gap-1">
        {UNIT_STEP_META.map((item) => {
          const isCurrent = item.step === clampedStep
          const isCompleted = completedSet.has(item.step)
          return (
            <li key={item.step} className="min-w-0">
              <div
                aria-current={isCurrent ? 'step' : undefined}
                className={cn(
                  'flex min-w-0 items-center justify-center gap-1.5 rounded-xl px-1 py-1.5 transition-all duration-300 ease-out sm:justify-start sm:px-2',
                  isCurrent
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : isCompleted
                      ? 'bg-primary-soft/60 text-primary-hover'
                      : 'text-muted-foreground',
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'flex size-5 shrink-0 items-center justify-center rounded-full text-caption font-semibold tabular-nums transition-colors duration-300',
                    isCurrent
                      ? 'bg-primary-foreground text-primary'
                      : isCompleted
                        ? 'bg-card text-primary-hover'
                        : 'bg-muted text-muted-foreground',
                  )}
                >
                  {isCompleted ? <Check className="size-3" strokeWidth={2.8} /> : item.step}
                </span>
                <span
                  className={cn(
                    'hidden truncate text-caption font-medium sm:inline',
                    isCurrent && 'text-primary-foreground',
                  )}
                  aria-hidden="true"
                >
                  {item.shortName}
                </span>
                <span className="sr-only">
                  第 {item.step} 步：{item.name}
                  {isCurrent ? '，当前步骤' : isCompleted ? '，已完成' : '，未完成'}
                </span>
              </div>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
