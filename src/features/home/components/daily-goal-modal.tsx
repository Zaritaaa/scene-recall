import { useState } from 'react'
import { Modal } from '@/components/common/modal'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from '@/lib/toast'
import { DAILY_GOAL_LIMITS, saveDailyGoals, validateDailyGoalInput } from '@/services/learning-plan'

interface DailyGoalModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  newWordGoal: number
  minutesGoal: number
}

interface GoalErrors {
  words?: string
  minutes?: string
}

export function DailyGoalModal(props: DailyGoalModalProps) {
  if (!props.open) return null
  return <DailyGoalModalDialog {...props} />
}

function DailyGoalModalDialog({
  onOpenChange,
  newWordGoal,
  minutesGoal,
}: Omit<DailyGoalModalProps, 'open'>) {
  const [wordsInput, setWordsInput] = useState(String(newWordGoal))
  const [minutesInput, setMinutesInput] = useState(String(minutesGoal))
  const [errors, setErrors] = useState<GoalErrors>({})
  const [saving, setSaving] = useState(false)

  async function handleSave() {
    const wordsResult = validateDailyGoalInput(wordsInput, 'newWords')
    const minutesResult = validateDailyGoalInput(minutesInput, 'minutes')
    setErrors({
      words: wordsResult.ok ? undefined : wordsResult.message,
      minutes: minutesResult.ok ? undefined : minutesResult.message,
    })
    if (!wordsResult.ok || !minutesResult.ok) return

    setSaving(true)
    try {
      await saveDailyGoals(wordsResult.value, minutesResult.value)
      toast.success('每日目标已更新', {
        description: `每天 ${wordsResult.value} 个新词 · ${minutesResult.value} 分钟`,
      })
      onOpenChange(false)
    } catch (error) {
      console.error('[home] 保存每日目标失败', error)
      toast.error('保存失败', { description: '请稍后再试一次' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open
      onOpenChange={(nextOpen) => {
        if (!saving) onOpenChange(nextOpen)
      }}
      title="调整每日目标"
      description="设置每天想完成的新词数量和学习时长，修改后立即生效。"
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={saving}
          >
            取消
          </Button>
          <Button type="button" onClick={handleSave} loading={saving}>
            保存目标
          </Button>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="daily-new-word-goal">每日新词</Label>
          <Input
            id="daily-new-word-goal"
            inputMode="numeric"
            autoComplete="off"
            value={wordsInput}
            onChange={(event) => {
              setWordsInput(event.target.value)
              if (errors.words) setErrors((prev) => ({ ...prev, words: undefined }))
            }}
            aria-invalid={errors.words ? true : undefined}
            aria-describedby={
              errors.words ? 'daily-new-word-goal-error' : 'daily-new-word-goal-hint'
            }
          />
          {errors.words ? (
            <p id="daily-new-word-goal-error" className="text-caption font-normal text-destructive">
              {errors.words}
            </p>
          ) : (
            <p
              id="daily-new-word-goal-hint"
              className="text-caption font-normal text-muted-foreground"
            >
              范围 {DAILY_GOAL_LIMITS.newWords.min}–{DAILY_GOAL_LIMITS.newWords.max} 个，建议从 20
              个开始
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="daily-minutes-goal">每日学习时长（分钟）</Label>
          <Input
            id="daily-minutes-goal"
            inputMode="numeric"
            autoComplete="off"
            value={minutesInput}
            onChange={(event) => {
              setMinutesInput(event.target.value)
              if (errors.minutes) setErrors((prev) => ({ ...prev, minutes: undefined }))
            }}
            aria-invalid={errors.minutes ? true : undefined}
            aria-describedby={
              errors.minutes ? 'daily-minutes-goal-error' : 'daily-minutes-goal-hint'
            }
          />
          {errors.minutes ? (
            <p id="daily-minutes-goal-error" className="text-caption font-normal text-destructive">
              {errors.minutes}
            </p>
          ) : (
            <p
              id="daily-minutes-goal-hint"
              className="text-caption font-normal text-muted-foreground"
            >
              范围 {DAILY_GOAL_LIMITS.minutes.min}–{DAILY_GOAL_LIMITS.minutes.max}{' '}
              分钟，只统计有效学习时间
            </p>
          )}
        </div>
      </div>
    </Modal>
  )
}
