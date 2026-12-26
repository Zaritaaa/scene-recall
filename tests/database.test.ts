import 'fake-indexeddb/auto'
import Dexie from 'dexie'
import { afterEach, describe, expect, it } from 'vitest'
import { SceneRecallDatabase } from '@/data/db/database'

const TEST_DB_NAME = 'scene-recall-test'

describe('SceneRecallDatabase', () => {
  let database: SceneRecallDatabase | null = null

  afterEach(async () => {
    if (database) {
      database.close()
      await database.delete()
      database = null
    }
  })

  it('包含全部用户数据表', async () => {
    database = new SceneRecallDatabase(TEST_DB_NAME)
    await database.open()
    const tableNames = database.tables.map((table) => table.name).sort()
    expect(tableNames).toEqual([
      'dailyStats',
      'profile',
      'reviewLogs',
      'simulationAttempts',
      'studySessions',
      'unitProgress',
      'wordProgress',
    ])
  })

  it('可以写入并读取用户档案', async () => {
    database = new SceneRecallDatabase(TEST_DB_NAME)
    const now = new Date().toISOString()
    await database.profile.put({
      id: 'local',
      learningGoals: ['cet4'],
      englishLevel: 'cet4',
      activeWordbookId: null,
      dailyNewWordGoal: 20,
      dailyMinutesGoal: 15,
      onboardingCompleted: false,
      contentVersion: '0.1.0',
      createdAt: now,
      updatedAt: now,
    })

    const profile = await database.profile.get('local')
    expect(profile?.learningGoals).toEqual(['cet4'])
    expect(profile?.dailyNewWordGoal).toBe(20)
  })

  it('从 v1 升级到 v2：旧版单选 learningGoal 自动迁移为 learningGoals 数组', async () => {
    const legacyDb = new Dexie(TEST_DB_NAME)
    legacyDb.version(1).stores({
      profile: 'id',
      wordProgress: 'wordId, phase, nextReviewAt, isFavorite',
      reviewLogs: '++id, wordId, reviewedAt',
      unitProgress: 'id, sceneId, status',
      studySessions: '++id, type, startedAt',
      dailyStats: 'date',
    })
    const now = new Date().toISOString()
    await legacyDb.open()
    await legacyDb.table('profile').put({
      id: 'local',
      learningGoal: 'cet6',
      englishLevel: 'cet6',
      activeWordbookId: 'cet6',
      dailyNewWordGoal: 20,
      dailyMinutesGoal: 15,
      onboardingCompleted: true,
      contentVersion: '0.1.0',
      createdAt: now,
      updatedAt: now,
    })
    legacyDb.close()

    database = new SceneRecallDatabase(TEST_DB_NAME)
    await database.open()
    const migrated = (await database.profile.get('local')) as
      (Record<string, unknown> & { learningGoals?: string[] }) | undefined

    expect(migrated?.learningGoals).toEqual(['cet6'])
    expect(migrated && 'learningGoal' in migrated).toBe(false)
    expect(migrated?.activeWordbookId).toBe('cet6')
    expect(migrated?.onboardingCompleted).toBe(true)
  })

  it('从 v2 升级到 v3：新增模拟记录表，旧单词进度补齐连续答对与调度字段', async () => {
    const legacyDb = new Dexie(TEST_DB_NAME)
    legacyDb.version(2).stores({
      profile: 'id',
      wordProgress: 'wordId, phase, nextReviewAt, isFavorite',
      reviewLogs: '++id, wordId, reviewedAt',
      unitProgress: 'id, sceneId, status',
      studySessions: '++id, type, startedAt',
      dailyStats: 'date',
    })
    const now = new Date().toISOString()
    await legacyDb.open()
    await legacyDb.table('wordProgress').bulkPut([
      {
        wordId: 'w-learning',
        phase: 'learning',
        isFavorite: false,
        firstLearnedAt: now,
        lastStudiedAt: now,
        nextReviewAt: now,
        intervalDays: 1,
        easeFactor: 2.5,
        repetitions: 1,
        lapses: 0,
        correctCount: 0,
        wrongCount: 0,
      },
      {
        wordId: 'w-familiar',
        phase: 'familiar',
        isFavorite: true,
        firstLearnedAt: now,
        lastStudiedAt: now,
        nextReviewAt: now,
        intervalDays: 3,
        easeFactor: 2.5,
        repetitions: 2,
        lapses: 0,
        correctCount: 2,
        wrongCount: 0,
      },
      {
        wordId: 'w-mastered',
        phase: 'mastered',
        isFavorite: false,
        firstLearnedAt: now,
        lastStudiedAt: now,
        nextReviewAt: now,
        intervalDays: 7,
        easeFactor: 2.3,
        repetitions: 4,
        lapses: 1,
        correctCount: 5,
        wrongCount: 1,
      },
    ])
    legacyDb.close()

    database = new SceneRecallDatabase(TEST_DB_NAME)
    await database.open()
    const records = await database.wordProgress.toArray()
    const byId = new Map(records.map((record) => [record.wordId, record]))

    expect(records).toHaveLength(3)
    expect(byId.get('w-learning')).toMatchObject({
      consecutiveCorrect: 0,
      easeFactor: 2.5,
      intervalDays: 1,
      correctCount: 0,
      wrongCount: 0,
      lapses: 0,
    })
    expect(byId.get('w-familiar')).toMatchObject({
      consecutiveCorrect: 2,
      easeFactor: 2.5,
      intervalDays: 3,
      correctCount: 2,
    })
    expect(byId.get('w-mastered')).toMatchObject({
      consecutiveCorrect: 4,
      easeFactor: 2.3,
      intervalDays: 7,
      correctCount: 5,
      wrongCount: 1,
      lapses: 1,
    })
    for (const record of records) {
      expect('repetitions' in record).toBe(false)
    }
    expect(await database.simulationAttempts.count()).toBe(0)
  })
})
