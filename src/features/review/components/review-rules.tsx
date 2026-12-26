import { Lightbulb } from 'lucide-react'
import { Card } from '@/components/ui/card'

const REVIEW_RULES = [
  {
    title: '答对会逐步延长间隔',
    description:
      '连续答对第 1、2、3 次后，间隔依次变为 2、4、7 天；从第 4 次起按上次间隔乘以难度系数延长（15–180 天）。',
  },
  {
    title: '连续答对 4 次才进入“已掌握”',
    description:
      '只有连续答对满 4 次才会自动进入“已掌握”；中途答错会清零连续记录，表现不稳定不会直接判定掌握。',
  },
  {
    title: '答错会缩短间隔并重新累计',
    description:
      '答错后回到“学习中”；原间隔超过 1 天时改为 1 天后再复习，原间隔不超过 1 天时 10 分钟后就可以重试。',
  },
  {
    title: '已掌握也会定期复查',
    description:
      '进入“已掌握”后仍会在较长间隔后到期复习；答对会继续保持或延长，答错会退回“学习中”。',
  },
]

/** 间隔复习规则说明：帮助用户理解动态复习时间是怎么算出来的 */
export function ReviewRulesCard() {
  return (
    <Card className="gap-0 py-0">
      <div className="flex flex-col gap-4 p-4 md:p-5">
        <div className="flex items-start gap-3">
          <span
            className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-honey-soft text-honey-foreground"
            aria-hidden="true"
          >
            <Lightbulb className="size-4.5" />
          </span>
          <div className="flex min-w-0 flex-col gap-1">
            <h2 className="text-h4 text-foreground">间隔复习怎么安排？</h2>
            <p className="text-small text-muted-foreground">
              新学单词默认 1
              天后首次复习，之后每次复习都会根据你的对错、连续答对次数和上次间隔动态计算，而不是所有单词固定日期。
            </p>
          </div>
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2">
          {REVIEW_RULES.map((rule, index) => (
            <div
              key={rule.title}
              className="flex items-start gap-2.5 rounded-2xl border border-border bg-muted/30 p-3.5"
            >
              <span
                className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-lg bg-card text-caption font-semibold text-primary-hover shadow-xs"
                aria-hidden="true"
              >
                {index + 1}
              </span>
              <div className="flex min-w-0 flex-col gap-0.5">
                <p className="text-small font-medium text-foreground">{rule.title}</p>
                <p className="text-caption font-normal leading-relaxed text-muted-foreground">
                  {rule.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Card>
  )
}
