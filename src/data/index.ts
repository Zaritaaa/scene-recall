import type { DataAccess } from './contracts'
import { localContentProvider } from './providers/local-content-provider'
import { localUserProvider } from './providers/local-user-provider'

const localDataAccess: DataAccess = {
  content: localContentProvider,
  user: localUserProvider,
}

/**
 * 统一数据访问入口。
 * 第一版游客模式固定使用本地适配器：静态内容来自只读内容源，用户学习数据来自 IndexedDB。
 * 未来接入 Supabase 时，在此切换为实现了同一 DataAccess 接口的云端适配器即可，
 * 页面与业务服务不需要直接感知底层存储。
 */
export function getDataAccess(): DataAccess {
  return localDataAccess
}

export type { DataAccess } from './contracts'
