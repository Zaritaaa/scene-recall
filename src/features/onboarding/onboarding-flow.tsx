import { useState, type ReactNode } from 'react'
import { ArrowRight, Check, CheckCircle2 } from 'lucide-react'
import { useNavigate } from 'react-router'
import { ProgressBar } from '@/components/common/progress-bar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { toast } from '@/lib/toast'
import { cn } from '@/lib/utils'
import {
  completeOnboarding,
  getRecommendedWordbookId,
  normalizeLearningGoals,
  toggleLearningGoal,
} from '@/services/learning-plan'
import type { Wordbook } from '@/types/content'
import {
  ENGLISH_LEVELS,
  ENGLISH_LEVEL_LABELS,
  LEARNING_GOALS,
  LEARNING_GOAL_LABELS,
  type EnglishLevel,
  type LearningGoal,
  type UserProfile,
} from '@/types/progress'

const TOTAL_STEPS = 3
type Step = 1 | 2 | 3

const STEPS = [
  {
    name: '选择学习方向',
    title: '你想为什么学英语？',
    description: '可以多选，学习方向会影响推荐的学习内容和默认词书，之后可以随时调整。',
  },
  {
    name: '选择英语水平',
    title: '你目前的英语水平大概是？',
    description: '英语水平只用于推荐合适的起点，不会限制你进入任何内容。',
  },
  {
    name: '选择词书',
    title: '选择一本当前要学的词书',
    description: '已按学习方向为你推荐词书，也可以换成其他词书或暂不绑定。',
  },
] as const

const GOAL_DESCRIPTIONS: Record<LearningGoal, string> = {
  cet4: '备考大学英语四级，打牢高频核心词',
  cet6: '备考大学英语六级，扩充进阶词汇',
  ielts: '雅思备考与海外学习生活',
  daily: '旅行、点餐与日常交流',
  business: '职场沟通与商务表达',
  other: '按自己的目标灵活学习',
}

const LEVEL_DESCRIPTIONS: Record<EnglishLevel, string> = {
  beginner: '刚刚开始系统学习英语',
  junior: '掌握基础词汇和简单句型',
  senior: '能读懂常见短文与日常对话',
  cet4: '具备大学英语四级水平',
  cet6: '具备大学英语六级水平',
  'ielts-plus': '雅思及以上，表达较自如',
}

interface OnboardingFlowProps {
  initialProfile: UserProfile
  wordbooks: Wordbook[]
}

export function OnboardingFlow({ initialProfile, wordbooks }: OnboardingFlowProps) {
  const navigate = useNavigate()
  const wordbookIds = wordbooks.map((book) => book.id)
  const initialWordbookId =
    initialProfile.activeWordbookId && wordbookIds.includes(initialProfile.activeWordbookId)
      ? initialProfile.activeWordbookId
      : null

  const [step, setStep] = useState<Step>(1)
  const [learningGoals, setLearningGoals] = useState<LearningGoal[]>(() =>
    normalizeLearningGoals(initialProfile.learningGoals),
  )
  const [englishLevel, setEnglishLevel] = useState<EnglishLevel | null>(initialProfile.englishLevel)
  const [activeWordbookId, setActiveWordbookId] = useState<string | null>(initialWordbookId)
  const [saving, setSaving] = useState(false)

  const isEditing = initialProfile.onboardingCompleted
  const recommendedWordbookId = getRecommendedWordbookId(learningGoals, wordbookIds)
  const canGoNext =
    step === 1 ? learningGoals.length > 0 : step === 2 ? englishLevel !== null : true
  const currentStep = STEPS[step - 1]

  function handleGoalToggle(goal: LearningGoal) {
    const nextGoals = toggleLearningGoal(learningGoals, goal)
    setLearningGoals(nextGoals)
    setActiveWordbookId(getRecommendedWordbookId(nextGoals, wordbookIds))
  }

  function handleNext() {
    if (step === 1 && learningGoals.length > 0) {
      setStep(2)
    } else if (step === 2 && englishLevel) {
      setStep(3)
    }
  }

  function handlePrev() {
    if (step === 3) {
      setStep(2)
    } else if (step === 2) {
      setStep(1)
    }
  }

  async function handleComplete() {
    if (learningGoals.length === 0 || !englishLevel || saving) return
    setSaving(true)
    try {
      await completeOnboarding({ learningGoals, englishLevel, activeWordbookId })
      toast.success(isEditing ? '学习计划已更新' : '学习计划已设置', {
        description: '首页已按你的选择更新。',
      })
      navigate('/', { replace: true })
    } catch (error) {
      console.error('[onboarding] 保存学习计划失败', error)
      toast.error('保存失败', { description: '请稍后再试一次' })
      setSaving(false)
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-3 text-small">
          <span className="font-medium text-foreground">
            第 {step} 步 / 共 {TOTAL_STEPS} 步
          </span>
          <span className="text-muted-foreground">{currentStep.name}</span>
        </div>
        <ProgressBar
          value={step}
          max={TOTAL_STEPS}
          showValue={false}
          size="sm"
          aria-label={`设置进度：第 ${step} 步，共 ${TOTAL_STEPS} 步`}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{currentStep.title}</CardTitle>
          <CardDescription>{currentStep.description}</CardDescription>
        </CardHeader>
        <CardContent>
          {step === 1 && (
            <div className="grid gap-3 sm:grid-cols-2">
              {LEARNING_GOALS.map((goal) => (
                <OptionCard
                  key={goal}
                  title={LEARNING_GOAL_LABELS[goal]}
                  description={GOAL_DESCRIPTIONS[goal]}
                  selected={learningGoals.includes(goal)}
                  onSelect={() => handleGoalToggle(goal)}
                  multiple
                />
              ))}
            </div>
          )}

          {step === 2 && (
            <div className="grid gap-3 sm:grid-cols-2">
              {ENGLISH_LEVELS.map((level) => (
                <OptionCard
                  key={level}
                  title={ENGLISH_LEVEL_LABELS[level]}
                  description={LEVEL_DESCRIPTIONS[level]}
                  selected={englishLevel === level}
                  onSelect={() => setEnglishLevel(level)}
                />
              ))}
            </div>
          )}

          {step === 3 && (
            <div className="grid gap-3">
              {wordbooks.map((book) => {
                const isRecommended = book.id === recommendedWordbookId
                return (
                  <OptionCard
                    key={book.id}
                    title={book.name}
                    description={book.description}
                    badge={
                      isRecommended ? (
                        <Badge variant="honey" dot>
                          推荐
                        </Badge>
                      ) : undefined
                    }
                    selected={activeWordbookId === book.id}
                    onSelect={() => setActiveWordbookId(book.id)}
                  />
                )
              })}
              {wordbooks.length === 0 && (
                <p className="text-small text-muted-foreground">
                  词书内容正在准备中，可以先完成设置，之后在词书管理中选择。
                </p>
              )}
              <OptionCard
                title="暂不绑定词书"
                description="先自由体验单词学习和场景内容，之后可以随时在词书管理中选择。"
                selected={activeWordbookId === null}
                onSelect={() => setActiveWordbookId(null)}
              />
            </div>
          )}
        </CardContent>
        <CardFooter className="justify-between gap-3">
          <div>
            {step > 1 && (
              <Button type="button" variant="outline" onClick={handlePrev} disabled={saving}>
                上一步
              </Button>
            )}
          </div>
          <div>
            {step < TOTAL_STEPS ? (
              <Button type="button" onClick={handleNext} disabled={!canGoNext}>
                下一步
                <ArrowRight />
              </Button>
            ) : (
              <Button type="button" onClick={handleComplete} loading={saving}>
                {isEditing ? '保存学习计划' : '完成设置，进入首页'}
                {!saving && <ArrowRight />}
              </Button>
            )}
          </div>
        </CardFooter>
      </Card>

      {step < TOTAL_STEPS && !canGoNext && (
        <p className="text-center text-small text-muted-foreground" role="status">
          {step === 1 ? '请至少选择一个学习方向后继续。' : '请选择一个英语水平后继续。'}
        </p>
      )}
    </div>
  )
}

interface OptionCardProps {
  title: string
  description: string
  selected: boolean
  onSelect: () => void
  badge?: ReactNode
  /** 多选场景使用方形勾选框，单选使用圆形 */
  multiple?: boolean
}

function OptionCard({ title, description, selected, onSelect, badge, multiple }: OptionCardProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className="h-full cursor-pointer rounded-xl text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/30"
    >
      <Card
        variant={selected ? 'default' : 'interactive'}
        className={cn(
          'h-full gap-1.5 p-4 transition-colors',
          selected && 'border-primary bg-primary-soft/45 shadow-card ring-2 ring-primary/15',
        )}
      >
        <div className="flex items-start justify-between gap-2">
          <span className="flex flex-wrap items-center gap-2">
            <span className="text-h4 text-foreground">{title}</span>
            {badge}
          </span>
          {selected ? (
            multiple ? (
              <span
                aria-hidden="true"
                className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground"
              >
                <Check className="size-3.5" />
              </span>
            ) : (
              <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
            )
          ) : (
            <span
              aria-hidden="true"
              className={cn(
                'mt-0.5 size-5 shrink-0 border border-border-strong',
                multiple ? 'rounded-md' : 'rounded-full',
              )}
            />
          )}
        </div>
        <span className="block text-small text-muted-foreground">{description}</span>
      </Card>
    </button>
  )
}
