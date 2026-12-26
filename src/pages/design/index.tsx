import { useState } from 'react'
import type { ReactNode } from 'react'
import {
  ArrowRight,
  Bookmark,
  ChevronRight,
  Heart,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Volume2,
} from 'lucide-react'
import { Link } from 'react-router'
import { EmptyState } from '@/components/common/empty-state'
import { PageLoading, SkeletonCard, SkeletonText, Spinner } from '@/components/common/loading'
import { Modal } from '@/components/common/modal'
import { ProgressBar } from '@/components/common/progress-bar'
import { ProgressRing } from '@/components/common/progress-ring'
import { PageHeader } from '@/components/layout/page-header'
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
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { toast } from '@/lib/toast'

const coreColors = [
  {
    token: '--primary',
    name: '主色 · 焦糖陶土',
    hex: '#B45E2E',
    note: '主按钮 / 链接 / 激活 / 进度',
  },
  { token: '--primary-hover', name: '主色深', hex: '#9E5026', note: '悬浮与按下' },
  { token: '--primary-soft', name: '主色浅底', hex: '#FBEBDD', note: '选中背景 / 品牌标签' },
  { token: '--honey', name: '辅助色 · 蜂蜜琥珀', hex: '#E9A94F', note: '高亮 / 点缀 / 次进度' },
  { token: '--honey-soft', name: '高亮浅底', hex: '#FDF3E2', note: '高亮卡片 / 推荐标签' },
  { token: '--background', name: '页面底色 · 燕麦奶油', hex: '#FAF6F0', note: '全站背景' },
  { token: '--card', name: '卡片面 · 纯白', hex: '#FFFFFF', note: '卡片 / 弹窗 / 输入框' },
  { token: '--muted', name: '次级面 · 暖米色', hex: '#F3EDE4', note: '次级区块 / 悬停' },
  { token: '--sidebar', name: '侧边栏底色', hex: '#F6F0E7', note: '桌面侧边栏' },
  { token: '--foreground', name: '正文文字 · 浓缩咖啡', hex: '#2F2822', note: '标题与正文' },
  { token: '--muted-foreground', name: '辅助文字 · 暖灰棕', hex: '#7A6F63', note: '说明与元信息' },
  { token: '--placeholder', name: '占位文字', hex: '#A89D90', note: '占位 / 禁用' },
  { token: '--border', name: '边框 · 暖发丝线', hex: '#EAE1D5', note: '卡片 / 分割线' },
  { token: '--input', name: '输入框边框', hex: '#D9CCBC', note: '强调分割 / 输入框' },
]

const semanticColors = [
  { name: '成功 Success', hex: '#2F7F4C', soft: '#E8F4EC', note: '已掌握 / 已完成' },
  { name: '警告 Warning', hex: '#A66A12', soft: '#FCF3E0', note: '待复习 / 提醒' },
  { name: '错误 Error', hex: '#B93C36', soft: '#FBEAE8', note: '错误 / 危险操作' },
  { name: '信息 Info', hex: '#3F6FA0', soft: '#EAF1F8', note: '基本掌握 / 提示' },
]

const categoryColors = [
  { name: '生活服务', hex: '#D68A4C', soft: '#FBF0E4' },
  { name: '交通旅行', hex: '#5C8CA8', soft: '#EBF2F7' },
  { name: '职场商务', hex: '#5F6E99', soft: '#EEF0F8' },
  { name: '日常社交', hex: '#D57C6F', soft: '#FBEEEC' },
  { name: '学术及公共话题', hex: '#5E8A6C', soft: '#EBF3EE' },
]

const sceneSamples = [
  {
    src: '/images/scenes/coffee-shop.jpg',
    name: '咖啡店 Coffee Shop',
    category: '生活服务',
    accent: '#D68A4C',
    desc: '暖焦糖系 · 咖啡机、手冲壶、可颂与吧台',
  },
  {
    src: '/images/scenes/restaurant.jpg',
    name: '餐厅 Restaurant',
    category: '生活服务',
    accent: '#CD6E52',
    desc: '烤椒珊瑚系 · 餐桌、意面、烛台与吊灯',
  },
  {
    src: '/images/scenes/airport.jpg',
    name: '机场 Airport',
    category: '交通旅行',
    accent: '#5C8CA8',
    desc: '雾霭蓝系 · 候机座椅、登机箱、值机柜台与飞机',
  },
]

const typeScale = [
  { label: 'Display · 36/44 · 600', className: 'text-display', sample: 'Live the Language.' },
  { label: 'H1 · 28/36 · 600', className: 'text-h1', sample: '今天的场景：在咖啡店点单' },
  { label: 'H2 · 22/30 · 600', className: 'text-h2', sample: '场景学习与情景模拟' },
  { label: 'H3 · 17/24 · 600', className: 'text-h3', sample: '基础卡片标题' },
  { label: 'H4 · 15/22 · 600', className: 'text-h4', sample: '小标题与分组标题' },
  {
    label: 'Body · 15/24 · 400',
    className: 'text-body',
    sample: '以真实生活场景为组织单位，把单词放进真正会用到的对话里。',
  },
  {
    label: 'Small · 13/20 · 400',
    className: 'text-small',
    sample: '辅助说明、元信息与卡片描述文字。',
  },
  { label: 'Caption · 12/16 · 500', className: 'text-caption', sample: '标签 · 徽章 · 标注' },
]

function Section({
  title,
  description,
  children,
}: {
  title: string
  description?: string
  children: ReactNode
}) {
  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="text-h2">{title}</h2>
        {description && <p className="max-w-3xl text-small text-muted-foreground">{description}</p>}
      </div>
      {children}
    </section>
  )
}

function SwatchCard({
  name,
  hex,
  note,
  token,
}: {
  name: string
  hex: string
  note: string
  token?: string
}) {
  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card">
      <div className="h-14 border-b border-border" style={{ backgroundColor: hex }} />
      <div className="flex flex-col gap-0.5 p-3">
        <span className="text-small font-medium text-foreground">{name}</span>
        <span className="text-xs text-muted-foreground">{note}</span>
        <span className="font-mono text-xs text-muted-foreground">
          {hex}
          {token ? ` · ${token}` : ''}
        </span>
      </div>
    </div>
  )
}

export function DesignSystemPage() {
  const [modalOpen, setModalOpen] = useState(false)

  return (
    <div className="flex flex-col gap-10">
      <PageHeader
        title="设计规范与组件预览"
        description="阶段二 · SceneRecall UI Design System。本页仅在开发环境可用（/design），用于统一验收色彩、字体、公共组件与插画风格；所有页面只引用同一套主题 token。"
        actions={
          <Badge variant="honey" dot>
            阶段二 · UI Design System
          </Badge>
        }
      />

      <Section
        title="色彩系统"
        description="焦糖陶土主色 + 蜂蜜琥珀辅助色 + 燕麦奶油底色 + 白色卡片；所有颜色统一维护在 src/index.css 的 CSS 变量中，不写死色值。第一版仅浅色模式。"
      >
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {coreColors.map((color) => (
            <SwatchCard key={color.token} {...color} />
          ))}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>状态色</CardTitle>
            <CardDescription>每类状态色包含「深色文字/图标」与「浅底」两个色值。</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {semanticColors.map((color) => (
              <div key={color.name} className="overflow-hidden rounded-lg border border-border">
                <div className="flex h-12">
                  <div className="flex-1" style={{ backgroundColor: color.hex }} />
                  <div className="flex-1" style={{ backgroundColor: color.soft }} />
                </div>
                <div className="flex flex-col gap-0.5 bg-card p-3">
                  <span className="text-small font-medium text-foreground">{color.name}</span>
                  <span className="text-xs text-muted-foreground">{color.note}</span>
                  <span className="font-mono text-xs text-muted-foreground">
                    {color.hex} / {color.soft}
                  </span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>场景主题色</CardTitle>
            <CardDescription>
              仅用于场景插画、分类标签与场景卡片，控制在同一低饱和区间；不用于主按钮。
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {categoryColors.map((color) => (
              <span
                key={color.name}
                className="inline-flex h-8 items-center gap-2 rounded-full border border-border px-3 text-small font-medium"
                style={{ backgroundColor: color.soft, color: '#4a3a2c' }}
              >
                <span
                  className="size-2.5 rounded-full"
                  style={{ backgroundColor: color.hex }}
                  aria-hidden="true"
                />
                {color.name}
                <span className="font-mono text-xs text-muted-foreground">{color.hex}</span>
              </span>
            ))}
          </CardContent>
        </Card>
      </Section>

      <Section
        title="字体与层级"
        description="英文与数字使用 Geist Variable，中文回退到系统字体（PingFang SC / Microsoft YaHei / Noto Sans SC）；字重仅 400 / 500 / 600 三档。"
      >
        <Card>
          <CardContent className="flex flex-col gap-5">
            {typeScale.map((row) => (
              <div
                key={row.label}
                className="grid gap-1.5 md:grid-cols-[210px_1fr] md:items-baseline md:gap-4"
              >
                <span className="text-xs text-muted-foreground">{row.label}</span>
                <span className={row.className}>{row.sample}</span>
              </div>
            ))}
            <Separator />
            <div className="grid gap-1.5 md:grid-cols-[210px_1fr] md:items-baseline md:gap-4">
              <span className="text-xs text-muted-foreground">Word Display · 34/40 · 600</span>
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="text-word">reservation</span>
                <span className="text-small text-muted-foreground">
                  /ˌrezərˈveɪʃn/ · n. 预订；预约
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </Section>

      <Section
        title="圆角与阴影"
        description="圆角基准：按钮 / 输入框 10px、卡片 16px、弹窗与 Hero 面板 20px；阴影为极轻的暖棕色投影。"
      >
        <Card>
          <CardContent className="flex flex-col gap-6">
            <div className="flex flex-wrap items-end gap-4">
              {[
                { label: 'rounded-md · 10px', cls: 'rounded-md' },
                { label: 'rounded-lg · 12px', cls: 'rounded-lg' },
                { label: 'rounded-xl · 16px', cls: 'rounded-xl' },
                { label: 'rounded-2xl · 20px', cls: 'rounded-2xl' },
              ].map((item) => (
                <div key={item.label} className="flex flex-col items-center gap-2">
                  <div
                    className={`size-16 border border-border bg-muted ${item.cls}`}
                    aria-hidden="true"
                  />
                  <span className="text-xs text-muted-foreground">{item.label}</span>
                </div>
              ))}
            </div>
            <Separator />
            <div className="flex flex-wrap items-end gap-4">
              {[
                { label: 'shadow-xs', cls: 'shadow-xs' },
                { label: 'shadow-card（默认）', cls: 'shadow-card' },
                { label: 'shadow-md', cls: 'shadow-md' },
                { label: 'shadow-lg', cls: 'shadow-lg' },
              ].map((item) => (
                <div key={item.label} className="flex flex-col items-center gap-2">
                  <div
                    className={`size-16 rounded-xl border border-border bg-card ${item.cls}`}
                    aria-hidden="true"
                  />
                  <span className="text-xs text-muted-foreground">{item.label}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </Section>

      <Section
        title="按钮 Button"
        description="每屏只保留一个 Primary 主按钮；次要操作使用 Secondary / Outline；图标操作使用 Ghost；危险操作必须二次确认。"
      >
        <Card>
          <CardContent className="flex flex-col gap-6">
            <div className="flex flex-col gap-3">
              <p className="text-caption text-muted-foreground">变体</p>
              <div className="flex flex-wrap items-center gap-3">
                <Button
                  onClick={() =>
                    toast.success('已开始学习', { description: '演示按钮，不写入真实学习数据' })
                  }
                >
                  开始学习
                  <ArrowRight aria-hidden="true" />
                </Button>
                <Button variant="secondary">查看解析</Button>
                <Button variant="outline">
                  <Bookmark aria-hidden="true" />
                  收藏
                </Button>
                <Button variant="ghost">
                  <Volume2 aria-hidden="true" />
                  播放发音
                </Button>
                <Button variant="destructive">
                  <Trash2 aria-hidden="true" />
                  重置进度
                </Button>
                <Button variant="destructive-solid">
                  <Trash2 aria-hidden="true" />
                  确认重置
                </Button>
                <Button variant="link">
                  查看例句
                  <ChevronRight aria-hidden="true" />
                </Button>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <p className="text-caption text-muted-foreground">尺寸（sm 32 / md 40 / lg 48）</p>
              <div className="flex flex-wrap items-center gap-3">
                <Button size="sm">小按钮 sm</Button>
                <Button>默认 md</Button>
                <Button size="lg">大按钮 lg</Button>
                <Button size="icon" aria-label="添加">
                  <Plus aria-hidden="true" />
                </Button>
                <Button size="icon" variant="outline" aria-label="收藏">
                  <Heart aria-hidden="true" />
                </Button>
                <Button size="icon" variant="ghost" aria-label="播放发音">
                  <Volume2 aria-hidden="true" />
                </Button>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <p className="text-caption text-muted-foreground">状态</p>
              <div className="flex flex-wrap items-center gap-3">
                <Button loading>提交中</Button>
                <Button variant="outline" loading>
                  保存中
                </Button>
                <Button disabled>已禁用</Button>
                <Button variant="secondary">
                  <Sparkles aria-hidden="true" />
                  带图标
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </Section>

      <Section
        title="卡片 Card"
        description="白底 + 细边框 + 16px 圆角 + 轻阴影；悬停态、高亮态、柔和态与虚线态覆盖各类信息层级。"
      >
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>基础卡片</CardTitle>
              <CardDescription>默认用于信息展示，移动端内边距 16px、桌面 20px。</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-body text-muted-foreground">
                标题 17px/600，描述 13px 暖灰棕；卡片内不要叠加多层阴影。
              </p>
            </CardContent>
            <CardFooter>
              <Button variant="ghost" size="sm">
                次要操作
              </Button>
              <Button variant="outline" size="sm">
                查看详情
                <ChevronRight aria-hidden="true" />
              </Button>
            </CardFooter>
          </Card>

          <Card variant="interactive" className="cursor-pointer">
            <CardHeader>
              <CardTitle>可交互卡片</CardTitle>
              <CardDescription>用于词书、场景、单元入口，整卡可点击。</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-body text-muted-foreground">
                悬停时边框加深、阴影升到 shadow-md，并轻微上浮 2px。
              </p>
            </CardContent>
          </Card>

          <Card variant="highlight">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Badge variant="honey" dot>
                  推荐
                </Badge>
              </div>
              <CardTitle>高亮卡片</CardTitle>
              <CardDescription>浅蜂蜜底 + 主色描边，用于今日任务与推荐入口。</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-body text-muted-foreground">
                每屏最多出现 1–2 个，避免视觉焦点分散。
              </p>
            </CardContent>
          </Card>

          <Card variant="muted">
            <CardHeader>
              <CardTitle>柔和卡片</CardTitle>
              <CardDescription>暖米色底、无阴影，用于卡片内部的次级区块。</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-body text-muted-foreground">
                适合总结页小节、提示块、引用内容；卡片嵌套最多一层。
              </p>
            </CardContent>
          </Card>

          <Card variant="dashed" className="md:col-span-2">
            <CardHeader>
              <CardTitle>虚线卡片</CardTitle>
              <CardDescription>虚线边框、透明底，用于空状态容器与占位入口。</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-body text-muted-foreground">
                下方「空状态 EmptyState」区域即采用此卡片作为容器。
              </p>
            </CardContent>
          </Card>
        </div>
      </Section>

      <Section
        title="标签 Badge"
        description="胶囊形、高 22px、12px 字号；单词五状态与场景状态统一使用以下语义映射。"
      >
        <Card>
          <CardContent className="flex flex-col gap-6">
            <div className="flex flex-col gap-3">
              <p className="text-caption text-muted-foreground">变体</p>
              <div className="flex flex-wrap items-center gap-2">
                <Badge>品牌 default</Badge>
                <Badge variant="neutral">中性 neutral</Badge>
                <Badge variant="secondary">奶咖 secondary</Badge>
                <Badge variant="honey" dot>
                  蜂蜜 honey
                </Badge>
                <Badge variant="success" dot>
                  成功 success
                </Badge>
                <Badge variant="warning" dot>
                  警告 warning
                </Badge>
                <Badge variant="info" dot>
                  信息 info
                </Badge>
                <Badge variant="error" dot>
                  错误 error
                </Badge>
                <Badge variant="outline">描边 outline</Badge>
              </div>
            </div>
            <div className="flex flex-col gap-3">
              <p className="text-caption text-muted-foreground">单词状态</p>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="neutral" dot>
                  未学习
                </Badge>
                <Badge dot>学习中</Badge>
                <Badge variant="warning" dot>
                  待复习
                </Badge>
                <Badge variant="info" dot>
                  基本掌握
                </Badge>
                <Badge variant="success" dot>
                  已掌握
                </Badge>
              </div>
            </div>
            <div className="flex flex-col gap-3">
              <p className="text-caption text-muted-foreground">场景与推荐状态</p>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="success" dot>
                  已完成
                </Badge>
                <Badge dot>学习中</Badge>
                <Badge variant="honey" dot>
                  推荐
                </Badge>
                <Badge variant="neutral">即将上线</Badge>
                <Badge variant="outline">未开始</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </Section>

      <Section
        title="输入框 Input"
        description="高度 44px、圆角 10px；聚焦时主色边框 + 3px 主色浅光圈；错误态砖红边框并显示下方文案。"
      >
        <Card>
          <CardContent className="grid gap-5 md:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="design-daily-goal">每日新词目标</Label>
              <Input id="design-daily-goal" type="number" defaultValue={20} min={5} max={100} />
              <p className="text-xs text-muted-foreground">默认 20 个，可随时在首页调整。</p>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="design-error">输入框错误态</Label>
              <Input id="design-error" aria-invalid="true" defaultValue="abc" />
              <p className="text-xs text-destructive">请输入 1–100 之间的数字。</p>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="design-disabled">禁用状态</Label>
              <Input id="design-disabled" disabled placeholder="暂不可编辑" />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="design-search">搜索单词</Label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  id="design-search"
                  placeholder="输入单词、释义或场景…"
                  className="rounded-full pr-4 pl-10"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5 md:col-span-2">
              <Label htmlFor="design-notes">学习笔记</Label>
              <Textarea id="design-notes" placeholder="记录今天在场景里用到的新表达…" />
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 md:col-span-2">
              <div className="flex items-center gap-2.5">
                <Checkbox id="design-autoplay" defaultChecked />
                <Label htmlFor="design-autoplay" className="font-normal">
                  自动播放单词发音
                </Label>
              </div>
              <div className="flex items-center gap-2.5">
                <Switch id="design-phonetic" defaultChecked />
                <Label htmlFor="design-phonetic" className="font-normal">
                  显示音标
                </Label>
              </div>
            </div>
          </CardContent>
        </Card>
      </Section>

      <Section
        title="进度条 ProgressBar / ProgressRing"
        description="线性进度三档高度（6 / 8 / 12px）与环形进度；词书完成率与掌握率必须用两条独立进度条分别展示。"
      >
        <Card>
          <CardContent className="grid gap-8 md:grid-cols-2">
            <div className="flex flex-col gap-5">
              <ProgressBar label="词书完成率" value={300} max={500} valueText="300 / 500" />
              <ProgressBar
                label="词书掌握率"
                value={180}
                max={500}
                valueText="180 / 500"
                variant="honey"
              />
              <ProgressBar
                label="今日新词目标"
                value={20}
                max={20}
                valueText="20 / 20 · 已完成"
                variant="success"
              />
              <div className="flex flex-col gap-4">
                <ProgressBar
                  label="小尺寸 sm（6px）"
                  value={35}
                  size="sm"
                  showValue={false}
                  aria-label="小尺寸进度示例 35%"
                />
                <ProgressBar
                  label="默认尺寸 md（8px）"
                  value={55}
                  size="md"
                  showValue={false}
                  aria-label="默认尺寸进度示例 55%"
                />
                <ProgressBar
                  label="大尺寸 lg（12px）"
                  value={75}
                  size="lg"
                  showValue={false}
                  aria-label="大尺寸进度示例 75%"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-start justify-center gap-8 md:justify-start">
              <div className="flex flex-col items-center gap-2">
                <ProgressRing value={62} aria-label="今日学习目标完成 62%" />
                <span className="text-xs text-muted-foreground">96px · 默认主色</span>
              </div>
              <div className="flex flex-col items-center gap-2">
                <ProgressRing
                  value={80}
                  size={72}
                  strokeWidth={7}
                  variant="honey"
                  aria-label="场景完成度 80%"
                >
                  <span className="text-h3 tabular-nums">80%</span>
                  <span className="text-caption font-normal text-muted-foreground">场景</span>
                </ProgressRing>
                <span className="text-xs text-muted-foreground">72px · 蜂蜜色</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </Section>

      <Section
        title="弹窗 Modal"
        description="仅用于破坏性确认与必要的一次性引导；普通成功 / 失败反馈统一使用 Toast，不使用弹窗。"
      >
        <Card>
          <CardHeader>
            <CardTitle>Modal 弹窗</CardTitle>
            <CardDescription>
              支持 sm / md / lg 三档宽度；危险操作的最终确认按钮使用砖红色实心样式。
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="destructive" onClick={() => setModalOpen(true)}>
              <Trash2 aria-hidden="true" />
              打开确认弹窗（演示）
            </Button>
          </CardContent>
        </Card>

        <Modal
          open={modalOpen}
          onOpenChange={setModalOpen}
          title="重置学习进度？（演示）"
          description="此操作会清空本机上的全部单词学习记录，且无法恢复。"
          footer={
            <>
              <Button variant="outline" onClick={() => setModalOpen(false)}>
                取消
              </Button>
              <Button
                variant="destructive-solid"
                onClick={() => {
                  setModalOpen(false)
                  toast.info('演示弹窗已关闭', { description: '未执行任何真实数据操作' })
                }}
              >
                确认重置
              </Button>
            </>
          }
        >
          <p className="text-small text-muted-foreground">
            弹窗仅用于必要的确认场景；这里是演示内容，不会清空任何数据。
          </p>
        </Modal>
      </Section>

      <Section
        title="空状态 EmptyState"
        description="内置四种预设：无收藏、无待复习、暂无内容、加载失败；可自定义图标、标题、描述与操作按钮。"
      >
        <div className="grid gap-4 md:grid-cols-2">
          <Card variant="dashed">
            <EmptyState
              preset="no-favorites"
              action={
                <Button asChild size="sm" variant="outline">
                  <Link to="/vocabulary/study">去学单词</Link>
                </Button>
              }
            />
          </Card>
          <Card variant="dashed">
            <EmptyState preset="no-due" />
          </Card>
          <Card variant="dashed">
            <EmptyState preset="empty" />
          </Card>
          <Card variant="dashed">
            <EmptyState
              preset="error"
              action={
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => toast.info('演示：重新加载', { description: '未执行真实请求' })}
                >
                  重新加载
                </Button>
              }
            />
          </Card>
        </div>
      </Section>

      <Section
        title="加载 Loading"
        description="Spinner 三档尺寸、整页加载占位、骨架屏（文本 / 卡片），用于数据读取与页面加载过程。"
      >
        <Card>
          <CardContent className="flex flex-col gap-6">
            <div className="flex items-center gap-6">
              <Spinner size="sm" />
              <Spinner size="md" />
              <Spinner size="lg" />
              <span className="text-small text-muted-foreground">sm / md / lg</span>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <SkeletonCard />
              <div className="flex flex-col justify-center rounded-xl border border-border bg-card p-5 shadow-card">
                <SkeletonText lines={4} />
              </div>
            </div>
            <div className="rounded-xl border border-dashed border-border-strong">
              <PageLoading label="正在加载学习数据…（演示）" className="py-10" />
            </div>
          </CardContent>
        </Card>
      </Section>

      <Section
        title="Toast 轻提示"
        description="统一顶部居中显示、2.5 秒自动消失；业务中的演示 / 测试提示需明确标注，避免与真实学习记录混淆。"
      >
        <Card>
          <CardContent className="flex flex-wrap gap-3">
            <Button
              variant="secondary"
              onClick={() => toast.success('收藏成功', { description: '已加入我的单词本（演示）' })}
            >
              成功 Toast
            </Button>
            <Button
              variant="secondary"
              onClick={() => toast.error('保存失败', { description: '请检查网络后重试（演示）' })}
            >
              错误 Toast
            </Button>
            <Button
              variant="secondary"
              onClick={() =>
                toast.warning('学习计时已暂停', { description: '60 秒无操作后自动暂停（演示）' })
              }
            >
              警告 Toast
            </Button>
            <Button
              variant="secondary"
              onClick={() => toast.info('新提示', { description: '这是一条信息类提示（演示）' })}
            >
              信息 Toast
            </Button>
          </CardContent>
        </Card>
      </Section>

      <Section
        title="场景插画样张"
        description="三张样张用于确认统一画风：暖色纸感手绘、低饱和、不突出人物、画面无文字，以场景元素填充构图。正式使用时按 3:2 卡片封面或 16:9 详情头图裁切。"
      >
        <div className="grid gap-4 md:grid-cols-3">
          {sceneSamples.map((sample) => (
            <div
              key={sample.src}
              className="overflow-hidden rounded-xl border border-border bg-card shadow-card"
            >
              <img
                src={sample.src}
                alt={`${sample.name} 场景插画样张`}
                loading="lazy"
                className="aspect-[3/2] w-full object-cover"
              />
              <div className="flex flex-col gap-2 p-4">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="neutral">{sample.category}</Badge>
                  <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <span
                      className="size-3 rounded-full"
                      style={{ backgroundColor: sample.accent }}
                      aria-hidden="true"
                    />
                    <span className="font-mono">{sample.accent}</span>
                  </span>
                </div>
                <p className="text-h4 text-foreground">{sample.name}</p>
                <p className="text-small text-muted-foreground">{sample.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </Section>

      <p className="pb-4 text-center text-xs text-muted-foreground">
        SceneRecall UI Design System · 阶段二 · 本页仅开发环境可见（/design）
      </p>
    </div>
  )
}
