import { Badge } from '@/components/ui/badge'

interface StepHeadingProps {
  step: number
  title: string
  description: string
  meta?: string
}

/** 步骤 2–5 的统一标题区：步骤标识 + 说明 + 可选数量提示 */
export function StepHeading({ step, title, description, meta }: StepHeadingProps) {
  return (
    <div className="flex flex-col gap-1.5 px-1">
      <div className="flex flex-wrap items-center gap-2">
        <Badge
          variant="secondary"
          className="border border-primary/15 bg-primary-soft/70 text-primary-hover"
        >
          Step {step} · {title}
        </Badge>
        {meta && (
          <span className="text-caption font-normal tabular-nums text-muted-foreground">
            {meta}
          </span>
        )}
      </div>
      <p className="text-small text-muted-foreground">{description}</p>
    </div>
  )
}
