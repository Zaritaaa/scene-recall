import { useEffect, useState } from 'react'
import { PageHeader } from '@/components/layout/page-header'
import { Badge } from '@/components/ui/badge'
import { StepNavigation } from '@/features/learning/components/step-navigation'
import { UnitStepIntro } from '@/features/learning/components/unit-step-intro'
import { UnitStepPhrases } from '@/features/learning/components/unit-step-phrases'
import { UnitStepSentences } from '@/features/learning/components/unit-step-sentences'
import { UnitStepSimulation } from '@/features/learning/components/unit-step-simulation'
import { UnitStepSummary } from '@/features/learning/components/unit-step-summary'
import { UnitStepWords } from '@/features/learning/components/unit-step-words'
import { UnitStepper } from '@/features/learning/components/unit-stepper'
import { toast } from '@/lib/toast'
import {
  advanceFromStep,
  moveToPrevStep,
  restartSimulation,
  submitSimulationAnswer,
} from '@/services/scenario'
import { setWordFavorite } from '@/services/vocabulary'
import { UNIT_STEP_COUNT } from '@/types/progress'
import type { SimulationStepResult, UnitLearningData, UnitWordView } from '@/types/scenario'

/** 场景单元学习会话：编排六个独立步骤、步骤切换、收藏与模拟作答 */
export function UnitLearningSession({ data }: { data: UnitLearningData }) {
  const [pendingNav, setPendingNav] = useState<'prev' | 'next' | null>(null)
  const [favoritePendingWordId, setFavoritePendingWordId] = useState<string | null>(null)
  const [restartPending, setRestartPending] = useState(false)
  const step = Math.min(Math.max(Math.trunc(data.progress.currentStep), 1), UNIT_STEP_COUNT)

  // 进入单元或切换步骤时回到页面顶部，避免停留在上一步的滚动位置
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [data.unit.id, step])

  async function handlePrev() {
    if (pendingNav) return
    setPendingNav('prev')
    try {
      await moveToPrevStep(data.scene.id, data.unit.id)
    } catch (error) {
      console.error('[learning] 返回上一步失败', error)
      toast.error('切换步骤失败', { description: '请稍后再试一次。' })
    } finally {
      setPendingNav(null)
    }
  }

  async function handleNext() {
    if (pendingNav) return
    setPendingNav('next')
    try {
      const wasCompleted = data.progress.status === 'completed'
      const next = await advanceFromStep(data.scene.id, data.unit.id, step)
      if (step === 5 && next.status === 'completed' && !wasCompleted) {
        toast.success('本单元学习完成，学习记录已更新', {
          description: '今日完成单元已 +1，可以在学习总结里查看本次收获。',
        })
      }
    } catch (error) {
      console.error('[learning] 进入下一步失败', error)
      const description =
        error instanceof Error && error.message === '请先完成当前步骤，再继续下一步'
          ? error.message
          : '请稍后再试一次。'
      toast.error('切换步骤失败', { description })
    } finally {
      setPendingNav(null)
    }
  }

  async function handleToggleFavorite(word: UnitWordView) {
    if (favoritePendingWordId) return
    const nextFavorite = !word.isFavorite
    const hadProgress = word.progress !== null
    setFavoritePendingWordId(word.wordId)
    try {
      await setWordFavorite(word.wordId, nextFavorite)
      if (nextFavorite) {
        toast.success(`已收藏「${word.text}」`, {
          description: hadProgress ? '已加入我的单词本。' : '已加入我的单词本，并计入今日学习。',
        })
      } else {
        toast.info(`已取消收藏「${word.text}」`, {
          description: '学习记录仍然保留，可随时重新收藏。',
        })
      }
    } catch (error) {
      console.error('[learning] 更新收藏状态失败', error)
      toast.error('操作失败', { description: '请稍后再试一次。' })
    } finally {
      setFavoritePendingWordId(null)
    }
  }

  async function handleSubmitAnswer(
    roundId: string,
    answer: string,
  ): Promise<SimulationStepResult | null> {
    try {
      return await submitSimulationAnswer(data.scene.id, data.unit.id, roundId, answer)
    } catch (error) {
      console.error('[learning] 提交模拟答案失败', error)
      toast.error('提交答案失败', { description: '请稍后再试一次。' })
      return null
    }
  }

  async function handleRestartSimulation(): Promise<boolean> {
    if (restartPending) return false
    setRestartPending(true)
    try {
      await restartSimulation(data.scene.id, data.unit.id)
      toast.info('已重置本轮模拟', { description: '最佳成绩和已完成步骤会保留。' })
      return true
    } catch (error) {
      console.error('[learning] 重置模拟失败', error)
      toast.error('操作失败', { description: '请稍后再试一次。' })
      return false
    } finally {
      setRestartPending(false)
    }
  }

  function renderStep() {
    switch (step) {
      case 1:
        return <UnitStepIntro data={data} />
      case 2:
        return (
          <UnitStepWords
            words={data.words}
            favoritePendingWordId={favoritePendingWordId}
            onToggleFavorite={(word) => {
              void handleToggleFavorite(word)
            }}
          />
        )
      case 3:
        return <UnitStepPhrases unit={data.unit} />
      case 4:
        return <UnitStepSentences unit={data.unit} />
      case 5:
        return (
          <UnitStepSimulation
            data={data}
            onAnswer={handleSubmitAnswer}
            onRestart={handleRestartSimulation}
            restartPending={restartPending}
          />
        )
      case 6:
        return <UnitStepSummary data={data} />
      default:
        return null
    }
  }

  const unitTitle = data.unit.titleZh
    ? `${data.unit.titleZh} · ${data.unit.title}`
    : data.unit.title

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        backTo={`/scenarios/${data.scene.id}`}
        backLabel={`返回${data.scene.nameZh}场景`}
        eyebrow={
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="honey" dot>
              场景学习
            </Badge>
            <span className="text-caption font-normal text-muted-foreground">
              {data.scene.nameZh} · 第 {data.unitIndex + 1} / {data.unitTotal} 单元
            </span>
          </div>
        }
        title={unitTitle}
        description={data.unit.intro.objective}
      />

      <div className="sticky top-16 z-20 md:top-3">
        <UnitStepper currentStep={step} completedSteps={data.completedSteps} />
      </div>

      <div key={`${data.unit.id}:${step}`} className="animate-sr-fade-up">
        {renderStep()}
      </div>

      <StepNavigation
        data={data}
        pending={pendingNav}
        onPrev={() => {
          void handlePrev()
        }}
        onNext={() => {
          void handleNext()
        }}
      />
    </div>
  )
}
