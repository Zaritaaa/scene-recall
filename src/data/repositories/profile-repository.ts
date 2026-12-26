import { createDefaultProfile, GUEST_PROFILE_ID } from '@/data/contracts/user-data-repository'
import type { OnboardingInput, ProfilePatch } from '@/data/contracts/user-data-repository'
import { db } from '@/data/db/database'
import type { UserProfile } from '@/types/progress'

export { createDefaultProfile, GUEST_PROFILE_ID }
export type { OnboardingInput, ProfilePatch }

export async function getProfile(): Promise<UserProfile | undefined> {
  return db.profile.get(GUEST_PROFILE_ID)
}

/** 读取当前档案（不存在则为默认值），合并修改后写回；不会在只读查询中产生副作用 */
export async function saveProfilePatch(patch: ProfilePatch): Promise<UserProfile> {
  return db.transaction('rw', db.profile, async () => {
    const existing = await db.profile.get(GUEST_PROFILE_ID)
    const base = existing ?? createDefaultProfile()
    const updated: UserProfile = {
      ...base,
      ...patch,
      id: GUEST_PROFILE_ID,
      updatedAt: new Date().toISOString(),
    }
    await db.profile.put(updated)
    return updated
  })
}

export async function completeOnboarding(input: OnboardingInput): Promise<UserProfile> {
  return saveProfilePatch({ ...input, onboardingCompleted: true })
}
