import { BookOpen, Target, UsersRound } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { getCategoryVisual } from '@/features/scenarios/scene-visuals'
import { assetUrl } from '@/lib/asset-url'
import type { UnitLearningData } from '@/types/scenario'

/** Step 1 场景导入：场景名称、插画、人物身份、交流背景与学习目标 */
export function UnitStepIntro({ data }: { data: UnitLearningData }) {
  const { scene, unit } = data
  const visual = getCategoryVisual(scene.categoryId)
  const image = unit.intro.image ?? scene.coverImage
  const summaryChips = [
    `${unit.words.length} 个核心单词`,
    `${unit.phrases.length} 个常用短语`,
    `${unit.sentences.length} 个完整句子`,
    `${unit.simulation.rounds.length} 轮情景模拟`,
  ]

  return (
    <Card className="gap-0 overflow-hidden py-0">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted sm:aspect-[16/7] md:aspect-[16/6]">
        {image ? (
          <img
            src={assetUrl(image)}
            alt={`${scene.nameZh}场景插画`}
            className="size-full object-cover"
            loading="lazy"
          />
        ) : (
          <div
            className="flex size-full items-center justify-center"
            style={{
              background: `linear-gradient(140deg, ${visual.softColor}, #fff 55%, ${visual.tint})`,
            }}
          >
            <span className="text-small text-muted-foreground">场景插画准备中</span>
          </div>
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#2a211a]/80 via-[#2a211a]/25 to-transparent"
        />
        <div className="absolute inset-x-0 bottom-0 flex flex-col gap-1.5 p-4 md:p-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant="secondary"
              className="border border-white/20 bg-white/85 text-foreground backdrop-blur-sm"
            >
              Step 1 · 场景导入
            </Badge>
            <Badge
              variant="secondary"
              className="border border-white/15 bg-white/15 text-white backdrop-blur-sm"
            >
              第 {data.unitIndex + 1} / {data.unitTotal} 单元
            </Badge>
          </div>
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
            <h2 className="text-[1.5rem] leading-8 font-semibold tracking-tight text-white md:text-h1">
              {scene.nameZh}
            </h2>
            <span className="text-small text-white/80 md:text-body">{scene.name}</span>
          </div>
          <p className="text-small text-white/85 md:text-body">{unit.intro.title}</p>
        </div>
      </div>

      <div className="flex flex-col gap-5 p-4 md:p-6">
        <section className="flex flex-col gap-3">
          <h3 className="flex items-center gap-2 text-h4 text-foreground">
            <UsersRound className="size-4 text-primary-hover" aria-hidden="true" />
            本次对话人物
          </h3>
          <div className="grid gap-3 sm:grid-cols-2">
            {unit.intro.roles.map((role, index) => (
              <div
                key={`${role.name}-${index}`}
                className="flex items-center gap-3 rounded-2xl border border-border bg-muted/35 p-3.5"
              >
                <span
                  aria-hidden="true"
                  className={
                    index === 0
                      ? 'flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary-soft text-h4 text-primary-hover'
                      : 'flex size-11 shrink-0 items-center justify-center rounded-2xl bg-honey-soft text-h4 text-honey-foreground'
                  }
                >
                  {role.name.trim().slice(0, 1).toUpperCase()}
                </span>
                <div className="flex min-w-0 flex-col gap-0.5">
                  <span className="text-h4 text-foreground">{role.name}</span>
                  <span className="text-small text-muted-foreground">{role.identity}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="grid gap-3.5 md:grid-cols-2">
          <section className="flex flex-col gap-2 rounded-2xl border border-honey/30 bg-honey-soft/55 p-4">
            <h3 className="flex items-center gap-2 text-small font-medium text-honey-foreground">
              <BookOpen className="size-4" aria-hidden="true" />
              交流背景
            </h3>
            <p className="text-body text-foreground">{unit.intro.background}</p>
          </section>

          <section className="flex flex-col gap-2 rounded-2xl border border-primary/15 bg-primary-soft/55 p-4">
            <h3 className="flex items-center gap-2 text-small font-medium text-primary-hover">
              <Target className="size-4" aria-hidden="true" />
              本单元学习目标
            </h3>
            <p className="text-body text-foreground">{unit.intro.objective}</p>
          </section>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-border pt-4">
          <span className="text-caption font-normal text-muted-foreground">本单元包含</span>
          {summaryChips.map((chip) => (
            <span
              key={chip}
              className="rounded-full bg-muted px-2.5 py-1 text-caption font-normal text-foreground"
            >
              {chip}
            </span>
          ))}
        </div>
      </div>
    </Card>
  )
}
