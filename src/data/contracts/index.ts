import type { ContentRepository } from './content-repository'
import type { UserDataRepository } from './user-data-repository'

/** 统一数据访问入口：静态内容与用户学习数据物理分开保存，但通过同一接口访问 */
export interface DataAccess {
  content: ContentRepository
  user: UserDataRepository
}

export type { ContentRepository } from './content-repository'
export { createDefaultProfile, getUnitProgressId, GUEST_PROFILE_ID } from './user-data-repository'
export type {
  AddEffectiveStudyTimeInput,
  DailyStatsRepository,
  OnboardingInput,
  ProfilePatch,
  ReviewLogsRepository,
  SaveSimulationAttemptOptions,
  SaveUnitProgressOptions,
  SaveWordProgressOptions,
  SimulationAttemptsRepository,
  StudySessionsRepository,
  UserDataRepository,
  UserProfileRepository,
  UserScenariosRepository,
  UserWordsRepository,
} from './user-data-repository'
