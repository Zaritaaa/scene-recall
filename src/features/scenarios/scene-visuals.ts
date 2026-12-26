import {
  Briefcase,
  Coffee,
  Compass,
  Cpu,
  FileText,
  GraduationCap,
  Hotel,
  Leaf,
  MapPin,
  MessagesSquare,
  PartyPopper,
  Plane,
  Presentation,
  Store,
  TrainFront,
  UserRound,
  UsersRound,
  UtensilsCrossed,
  type LucideIcon,
} from 'lucide-react'
import type { SceneCategoryId } from '@/types/content'

export interface CategoryVisual {
  /** 类别主色（与设计文档类别色一致） */
  color: string
  /** 浅色底 */
  softColor: string
  /** 更淡的晕染 */
  tint: string
  borderColor: string
  icon: LucideIcon
  motif: string
}

export const CATEGORY_VISUALS: Record<SceneCategoryId, CategoryVisual> = {
  'life-services': {
    color: '#D68A4C',
    softColor: '#FBF0E2',
    tint: 'rgba(214, 138, 76, 0.13)',
    borderColor: 'rgba(214, 138, 76, 0.30)',
    icon: Store,
    motif: '街角日常',
  },
  travel: {
    color: '#5C8CA8',
    softColor: '#EAF2F7',
    tint: 'rgba(92, 140, 168, 0.13)',
    borderColor: 'rgba(92, 140, 168, 0.30)',
    icon: Compass,
    motif: '出发与抵达',
  },
  business: {
    color: '#5F6E99',
    softColor: '#EDF0F7',
    tint: 'rgba(95, 110, 153, 0.13)',
    borderColor: 'rgba(95, 110, 153, 0.30)',
    icon: Briefcase,
    motif: '职场沟通',
  },
  social: {
    color: '#D57C6F',
    softColor: '#FBEDEA',
    tint: 'rgba(213, 124, 111, 0.13)',
    borderColor: 'rgba(213, 124, 111, 0.30)',
    icon: UsersRound,
    motif: '日常往来',
  },
  academic: {
    color: '#5E8A6C',
    softColor: '#ECF3EE',
    tint: 'rgba(94, 138, 108, 0.13)',
    borderColor: 'rgba(94, 138, 108, 0.30)',
    icon: GraduationCap,
    motif: '思考与表达',
  },
}

const SCENE_ICONS: Record<string, LucideIcon> = {
  'coffee-shop': Coffee,
  restaurant: UtensilsCrossed,
  airport: Plane,
  hotel: Hotel,
  'train-station': TrainFront,
  'asking-directions': MapPin,
  'job-interview': Briefcase,
  'business-meeting': Presentation,
  'work-report': FileText,
  'self-introduction': UserRound,
  'small-talk': MessagesSquare,
  'friends-gathering': PartyPopper,
  education: GraduationCap,
  technology: Cpu,
  environment: Leaf,
}

export function getCategoryVisual(categoryId: SceneCategoryId): CategoryVisual {
  return CATEGORY_VISUALS[categoryId]
}

export function getSceneIcon(sceneId: string): LucideIcon {
  return SCENE_ICONS[sceneId] ?? MapPin
}
