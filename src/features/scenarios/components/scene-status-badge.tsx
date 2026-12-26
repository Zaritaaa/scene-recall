import { Badge } from '@/components/ui/badge'
import { SCENE_MAP_STATUS_LABELS, UNIT_LEARNING_STATUS_LABELS } from '@/services/scenario'
import type { SceneMapStatus, SceneUnitLearningViewStatus } from '@/types/scenario'

const sceneStatusVariant: Record<
  SceneMapStatus,
  'success' | 'info' | 'default' | 'honey' | 'neutral'
> = {
  completed: 'success',
  in_progress: 'info',
  not_started: 'default',
  preparing: 'honey',
  coming_soon: 'neutral',
}

const unitStatusVariant: Record<SceneUnitLearningViewStatus, 'success' | 'info' | 'neutral'> = {
  completed: 'success',
  in_progress: 'info',
  not_started: 'neutral',
}

export function SceneStatusBadge({
  status,
  className,
}: {
  status: SceneMapStatus
  className?: string
}) {
  return (
    <Badge variant={sceneStatusVariant[status]} dot className={className}>
      {SCENE_MAP_STATUS_LABELS[status]}
    </Badge>
  )
}

export function UnitStatusBadge({ status }: { status: SceneUnitLearningViewStatus }) {
  return (
    <Badge variant={unitStatusVariant[status]} dot>
      {UNIT_LEARNING_STATUS_LABELS[status]}
    </Badge>
  )
}
