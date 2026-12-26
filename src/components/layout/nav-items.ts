import {
  BookOpen,
  Bookmark,
  ChartColumn,
  Compass,
  Home,
  LibraryBig,
  RotateCcw,
  type LucideIcon,
} from 'lucide-react'

export interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  end?: boolean
}

export interface NavSection {
  title: string
  items: NavItem[]
}

export const navSections: NavSection[] = [
  {
    title: '学习',
    items: [
      { to: '/', label: '首页', icon: Home, end: true },
      { to: '/vocabulary/study', label: '单词学习', icon: BookOpen },
      { to: '/vocabulary/review', label: '待复习', icon: RotateCcw },
    ],
  },
  {
    title: '词汇',
    items: [
      { to: '/vocabulary/wordbooks', label: '词书管理', icon: LibraryBig },
      { to: '/my-words', label: '我的单词本', icon: Bookmark },
    ],
  },
  {
    title: '场景',
    items: [{ to: '/scenarios', label: '场景地图', icon: Compass }],
  },
  {
    title: '我的',
    items: [{ to: '/my-learning', label: '学习数据', icon: ChartColumn }],
  },
]

export const mobileNavItems: NavItem[] = [
  { to: '/', label: '首页', icon: Home, end: true },
  { to: '/vocabulary/study', label: '单词', icon: BookOpen },
  { to: '/scenarios', label: '场景', icon: Compass },
  { to: '/my-words', label: '单词本', icon: Bookmark },
  { to: '/my-learning', label: '数据', icon: ChartColumn },
]
