# SceneRecall UI 设计规范（阶段二）

> 本文件是 SceneRecall 统一设计系统的说明文档，面向产品与后续页面开发。
> 所有颜色、字体、圆角、阴影的真实取值都维护在 `src/index.css`，公共组件维护在 `src/components/common/`、`src/components/layout/` 与 `src/components/ui/`。
> 页面开发时只引用主题 token 和公共组件，不再单独写一套颜色或样式。

## 1. 设计方向

- 轻量化学习工具：温暖、简约、清爽、轻松，带一点适度的游戏化（进度、连续完成、徽章），但不模仿多邻国的高饱和卡通风格。
- 燕麦奶油色系：暖奶油色背景 + 白色卡片 + 焦糖陶土主色 + 蜂蜜琥珀辅助色，低饱和、低对比，长时间学习不刺眼。
- 信息优先：每屏只保留一个主操作（Primary），减少弹窗与干扰，不做传统教务后台的表格/菜单堆叠感。
- 统一优先：PC Web 优先，同时兼容手机浏览器；所有页面共用同一套 token、组件和布局外壳。
- 第一版仅浅色模式：不提供深色模式，也不跟随系统自动变暗（`color-scheme: light`）。

## 2. 主题入口与使用方式

主题唯一来源：`src/index.css`。

- 颜色以 CSS 变量定义在 `:root`，再通过 Tailwind v4 的 `@theme inline` 映射成工具类，例如 `bg-background`、`text-foreground`、`bg-primary`、`text-muted-foreground`、`border-border`、`shadow-card`、`text-h2`。
- 业务代码不直接写十六进制色值；需要新增语义色时先加到 `src/index.css`，再在页面中使用。
- 字体、圆角、阴影、字号层级同理，均使用 token 对应的工具类。

## 3. 色彩系统

### 3.1 品牌色

| 名称 | Token | 色值 | 用途 |
| --- | --- | --- | --- |
| 主色 · 焦糖陶土 | `--primary` / `bg-primary` | `#B45E2E` | 主按钮、链接、选中态、进度条 |
| 主色深 | `--primary-hover` | `#9E5026` | 悬停、按下 |
| 主色浅底 | `--primary-soft` | `#FBEBDD` | 选中背景、品牌标签、导航激活底色 |
| 辅色 · 蜂蜜琥珀 | `--honey` | `#E9A94F` | 高亮、点缀、次进度 |
| 辅色深字 | `--honey-foreground` | `#8A5716` | 蜂蜜色浅底上的文字 |
| 辅色浅底 | `--honey-soft` | `#FDF3E2` | 高亮卡片、推荐标签背景 |
| 次按钮暖米色 | `--secondary` | `#F5EADB` | 次要按钮、次级标签 |

### 3.2 基础面与文字

| 名称 | Token | 色值 | 用途 |
| --- | --- | --- | --- |
| 页面底色 · 燕麦奶油 | `--background` | `#FAF6F0` | 全站背景 |
| 卡片面 · 纯白 | `--card` | `#FFFFFF` | 卡片、弹窗、输入框 |
| 次表面 · 暖米色 | `--muted` | `#F3EDE4` | 次级区块、悬停、空状态图标底 |
| 侧边栏底色 | `--sidebar` | `#F6F0E7` | 桌面端侧边栏 |
| 正文文字 · 浓缩咖啡 | `--foreground` | `#2F2822` | 标题与正文 |
| 辅助文字 · 暖灰棕 | `--muted-foreground` | `#7A6F63` | 说明、元信息、卡片描述 |
| 占位文字 | `--placeholder` | `#A89D90` | 输入框占位、禁用文字 |
| 边框 · 暖发丝线 | `--border` | `#EAE1D5` | 卡片、分割线 |
| 强调边框 / 输入框 | `--border-strong` / `--input` | `#D9CCBC` | 输入框边框、悬停加深 |
| 输入框悬停 | `--input-hover` | `#C9B9A6` | 输入框 hover 边框 |
| 进度条底轨 | `--progress-track` | `#F1E9DE` | 进度条/环形进度底色 |

### 3.3 状态色

每种状态色由「深色文字/图标」与「浅底」成对使用：深色用于文字、图标、强调，浅底用于标签、提示块、卡片。状态色不用于大面积铺底。

| 状态 | 深色 | 浅底 | 语义与典型用途 |
| --- | --- | --- | --- |
| 成功 Success | `#2F7F4C` | `#E8F4EC` | 已掌握、已完成、成功提示 |
| 警告 Warning | `#A66A12` | `#FCF3E0` | 待复习、提醒、暂停提示 |
| 错误 Error | `#B93C36`（`--destructive`） | `#FBEAE8` | 错误、失败、危险操作 |
| 信息 Info | `#3F6FA0` | `#EAF1F8` | 基本掌握、中性提示 |

配套 token：`success` / `success-soft`、`warning` / `warning-soft`、`destructive` / `error-soft`、`info` / `info-soft`。

### 3.4 场景主题色（仅用于场景分类）

用于场景插画点缀、分类标签、场景卡片；控制在同一低饱和区间，不用于主按钮。

| 分类 | 标识 | 色值 |
| --- | --- | --- |
| 生活服务 | `life-services` | `#D68A4C` 暖焦糖 |
| 交通旅行 | `travel` | `#5C8CA8` 雾霾蓝 |
| 职场商务 | `business` | `#5F6E99` 灰蓝 |
| 日常社交 | `social` | `#D57C6F` 烤椒珊瑚 |
| 学术及公共话题 | `academic` | `#5E8A6C` 鼠尾草绿 |

数据图表使用 `--chart-1` 至 `--chart-5`（`#B45E2E`、`#E9A94F`、`#5D7D58`、`#5C8CA8`、`#D57C6F`）。

## 4. 字体规范

- 英文与数字：`Geist Variable`（通过 `@fontsource-variable/geist` 本地加载，不依赖外部字体 CDN）。
- 中文回退：`PingFang SC` → `Hiragino Sans GB` → `Microsoft YaHei` → `Noto Sans SC` → 系统无衬线字体。
- 字重只使用 400 / 500 / 600 三档，不引入更多字重。

### 4.1 标题与正文层级

| 层级 | 工具类 | 字号 / 行高 / 字重 | 用途 |
| --- | --- | --- | --- |
| Display | `text-display` | 36 / 44 / 600 | 首页 Hero 标语、品牌大字 |
| H1 | `text-h1` | 28 / 36 / 600 | 页面主标题（`PageHeader`） |
| H2 | `text-h2` | 22 / 30 / 600 | 区块标题、模块大标题 |
| H3 | `text-h3` | 17 / 24 / 600 | 卡片标题（`CardTitle` 默认）、弹窗标题 |
| H4 | `text-h4` | 15 / 22 / 600 | 小标题、分组标题、空状态标题 |
| Body | `text-body` | 15 / 24 / 400 | 正文默认（`body` 已默认） |
| Small | `text-small` | 13 / 20 / 400 | 辅助说明、元信息、卡片描述 |
| Caption | `text-caption` | 12 / 16 / 500 | 标签、徽章、标注、导航分组标题 |
| Word | `text-word` | 34 / 40 / 600 | 单词学习页的单词展示（配音标与释义） |

移动端页面标题在 `PageHeader` 中降为 24px，桌面端恢复 28px。

## 5. 间距规范

- 内容区最大宽度 1120px（`max-w-[1120px]`），居中；桌面端为「左侧 256px 侧边栏 + 主内容区」，移动端为「顶部导航 + 底部 5 项标签栏」。
- 主内容区内边距：桌面 `pt-8 / pb-12 / px-8`；移动 `pt-5 / pb-28（给底部导航留白）/ px-4`。
- 页面级纵向区块间距：24px（`gap-6`）；同组卡片间距 16px（`gap-4`）。
- 卡片内边距：移动 16px、桌面 20px（由 `Card` 自动处理）；卡片内元素间距以 8px / 12px / 16px 为主。
- 按钮、输入框、标签高度：输入框 44px；按钮 32 / 40 / 48px；标签 22px。
- 侧边栏宽度 256px；顶部移动导航高 56px；底部标签栏高约 64px。

## 6. 圆角与阴影

### 6.1 圆角

| 工具类 | 数值 | 典型用途 |
| --- | --- | --- |
| `rounded-xs` | 6px | 小图标底、微型控件 |
| `rounded-sm` | 8px | 小标签、骨架条 |
| `rounded-md` | 10px | 按钮、输入框、多选框 |
| `rounded-lg` | 12px | 小卡片、内嵌块 |
| `rounded-xl` | 16px | 标准卡片、场景卡片 |
| `rounded-2xl` | 20px | 弹窗、Hero 面板、空状态图标底 |
| `rounded-3xl` / `rounded-4xl` | 24 / 32px | 大图容器、宣传面板 |
| `rounded-full` | 全圆 | 徽章、进度条、圆形进度、开关 |

### 6.2 阴影

投影统一使用暖棕色（`rgba(63, 47, 32, …)`），保持极轻；卡片不同时叠加多层阴影。

| 工具类 | 用途 |
| --- | --- |
| `shadow-xs` | 主按钮、输入框等小控件 |
| `shadow-card` | 标准卡片默认阴影 |
| `shadow-md` | 卡片悬停、Toast |
| `shadow-lg` | 弹窗 Modal、大浮层 |

## 7. 公共组件规范

组件实现位置：

- 基础控件（shadcn/ui 主题化）：`src/components/ui/`
- 业务通用组件：`src/components/common/`
- 布局组件：`src/components/layout/`
- 消息提示封装：`src/lib/toast.ts`

### 7.1 Button

`import { Button } from '@/components/ui/button'`

- 变体：`default`（焦糖主按钮，每屏最多 1 个）、`secondary`（暖米色次按钮）、`outline`（白底描边）、`ghost`（无底色图标/文字按钮）、`destructive`（浅红底危险按钮，如「重置进度」）、`destructive-solid`（砖红实心，仅用于确认弹窗的最终确认）、`link`。
- 尺寸：`xs`（28px）、`sm`（32px）、`default`（40px）、`lg`（48px）；图标按钮：`icon-xs` / `icon-sm` / `icon` / `icon-lg`。
- 支持 `asChild`（配合 `<Link>` 使用）、`loading`（自动禁用并显示旋转图标）、`disabled`。
- 页面中按钮文案使用动词短语（如「开始学习」「查看解析」），图标默认 16px。

### 7.2 Card

`import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter, CardAction } from '@/components/ui/card'`

- 变体：`default`（白底细边框 + `shadow-card`）、`interactive`（可点击卡片，悬停上浮 2px、阴影加深）、`highlight`（蜂蜜浅底 + 主色描边，用于今日任务/推荐入口，每屏最多 1–2 个）、`muted`（暖米色无阴影，用于卡片内次级区块）、`dashed`（虚线透明底，用于空状态容器与占位入口）。
- 尺寸：`default`、`sm`（更紧凑的内边距与标题字号）。
- 可在 `CardAction` 放右上角操作；`CardFooter` 自带顶部分割线。
- 卡片内不叠加多层阴影；卡片嵌套最多一层。

### 7.3 Badge

`import { Badge } from '@/components/ui/badge'`

- 胶囊形、固定 22px 高、12px 字号，可带小圆点 `dot`。
- 变体：`default`（品牌浅底）、`neutral`、`secondary`、`honey`、`success`、`warning`、`info`、`error` / `destructive`、`outline`。
- 单词状态统一映射：未学习 `neutral` / 学习中 `default` / 待复习 `warning` / 基本掌握 `info` / 已掌握 `success`（建议加 `dot`）。
- 场景与推荐状态：已完成 `success` / 学习中 `default` / 推荐 `honey` / 即将上线 `neutral` / 未开始 `outline`。

### 7.4 ProgressBar 与 ProgressRing

- `ProgressBar`（`@/components/common/progress-bar`）：`value`、`max`（默认 100）、`size`（`sm` 6px / `md` 8px / `lg` 12px）、`variant`（`default` 主色 / `honey` 蜂蜜色 / `success` 成功绿）、可选 `label`、`valueText`、`showValue`。
- `ProgressRing`（`@/components/common/progress-ring`）：`value`（0–100）、`size`（默认 96px）、`strokeWidth`（默认 8px）、`variant`（`default` / `honey` / `success`），可在中心传入自定义内容。
- 业务规则提醒：词书「完成率」与「掌握率」必须用两条独立进度条分别展示，不能合并成一条。

### 7.5 Input / Textarea / Label / Checkbox / Switch

位置：`src/components/ui/`

- `Input`：高 44px、圆角 10px；聚焦时主色边框 + 3px 主色浅光晕；错误态用 `aria-invalid` 触发砖红边框；禁用态使用暖米色底与占位文字色。
- `Textarea`：最小高度 96px，其余状态与 Input 一致。
- `Label`：13px / 500，用于表单字段标题。
- `Checkbox`：18px 方形，选中时主色填充白色对勾。
- `Switch`：40×22px，开启为主色。
- 输入框下方错误文案使用 12px 砖红色文字；不使用浏览器默认校验气泡。

### 7.6 Modal

`import { Modal } from '@/components/common/modal'`

- 属性：`open`、`onOpenChange`、`title`、`description`、`children`、`footer`、`size`（`sm` / `md` / `lg`）。
- 圆角 20px、白色卡片、`shadow-lg`、遮罩为暖色半透明并带轻微模糊；右上角固定关闭按钮。
- 仅用于：破坏性操作二次确认、必要的一次性引导。普通成功 / 失败反馈统一使用 Toast，不用弹窗。
- 破坏性操作的最终确认按钮使用 `destructive-solid`，取消按钮使用 `outline`。

### 7.7 EmptyState

`import { EmptyState } from '@/components/common/empty-state'`

- 内置 4 个预设：`no-favorites`（还没有收藏的单词）、`no-due`（暂时没有待复习的单词）、`empty`（内容为空）、`error`（加载失败）。
- 可覆盖 `icon`、`title`、`description`，并通过 `action` 传入操作按钮（如「去学单词」「重新加载」）。
- 常放在 `Card variant="dashed"` 容器内；文案说明「为什么是空的」和「下一步做什么」。

### 7.8 PageHeader

`import { PageHeader } from '@/components/layout/page-header'`

- 属性：`title`、`description`、`backTo` / `backLabel`（返回链接）、`eyebrow`（标题上方的小标签）、`actions`（右侧操作区）。
- 移动端标题 24px、桌面端 28px；说明文字限制最大宽度 2xl，避免过长行宽。
- 除首页外，正式页面统一使用 `PageHeader` 作为页面标题区。

### 7.9 Sidebar / Navbar / MobileTabBar

- `Sidebar`（`@/components/layout/sidebar`）：桌面端固定左侧 256px，含品牌区、四个分组（学习 / 词汇 / 场景 / 我的）、底部版本说明；当前路由高亮为 `primary-soft` 底 + 深主色文字。
- `Navbar`（`@/components/layout/navbar`）：仅移动端显示，粘性顶部；支持返回链接、页面标题或品牌标识，以及右侧操作区。
- `MobileTabBar`（`@/components/layout/mobile-tab-bar`）：仅移动端显示，底部固定 5 项（首页 / 单词 / 场景 / 单词本 / 数据），当前项图标带主色浅底胶囊。
- 三者由 `src/layouts/app-shell.tsx` 统一挂载，页面不需要自行引入。

### 7.10 Loading

`import { Spinner, PageLoading, SkeletonText, SkeletonCard } from '@/components/common/loading'`

- `Spinner`：`sm`（16px）/ `md`（24px）/ `lg`（32px），主色旋转图标。
- `PageLoading`：居中加载 + 文案，用于页面级数据读取。
- `SkeletonText`、`SkeletonCard`：骨架占位，用于单词卡、词书卡、场景卡等内容加载。
- 加载态不使用全屏遮罩，优先局部骨架或区域加载。

### 7.11 Toast

`import { toast } from '@/lib/toast'`

- 方法：`toast.success`、`toast.error`、`toast.warning`、`toast.info`、`toast.message`，均可传第二参数 `{ description, duration }`。
- 统一在顶部居中显示（`position="top-center"`）、默认 2.5 秒自动消失；白色卡片 + 细边框 + 状态色图标。
- 演示 / 测试提示必须在文案中标注「演示」或「测试」，避免与真实学习记录混淆。

## 8. 场景插画规范

### 8.1 风格约定（已与产品经理确认）

- 暖色纸感手绘水彩 + 细腻墨线勾边，燕麦奶油底色，低饱和；每个场景只使用一个与分类对应的点缀色。
- **不突出人物**：画面中不出现人物主体，用场景物件与空间本身让用户理解角色与情境；如后续需要人物，仅可作极小的远景剪影，不作为视觉中心。
- **画面用相关元素填充构图**：每个场景至少包含 6–8 个与场景强相关的物件，形成完整可读的生活切片。
- **画面无文字**：菜单、招牌、登机牌、报纸等需要「有字」的位置使用抽象线条或色块，不出现真实可读文字、数字或品牌 Logo。
- 不追求写实摄影或 3D 渲染质感；所有场景保持同一画风，不新增其他风格。

### 8.2 构图与文件规格

- 源文件按 3:2 构图；正式封面按 3:2 卡片封面裁切，详情头图可按 16:9 裁切。
- 导出尺寸：宽 1280px，JPEG 质量约 86，单张约 150–180 KB；不使用 3MB 级 PNG 作为正式资源。
- 存放目录：`public/images/scenes/`，文件名使用场景标识：`coffee-shop.jpg`、`restaurant.jpg`、`airport.jpg`。

### 8.3 当前三张样张

| 文件 | 场景 | 点缀色 | 画面元素 |
| --- | --- | --- | --- |
| `public/images/scenes/coffee-shop.jpg` | 咖啡店 Coffee Shop（暖焦糖系） | `#D68A4C` | 咖啡机、手冲壶、可颂与吧台、甜点柜、拱窗、置物架、绿植、吧椅与扶手椅 |
| `public/images/scenes/restaurant.jpg` | 餐厅 Restaurant（烤椒珊瑚系） | `#CD6E52` | 餐桌、意面、沙拉、酒杯、烛台、珊瑚色餐巾与椅垫、吊灯、拱形夕阳窗 |
| `public/images/scenes/airport.jpg` | 机场 Airport（雾霾蓝系） | `#5C8CA8` | 落地窗、飞机、塔台、值机柜台、空白航班屏、候机座椅、登机箱、背包、绿植 |

后续新增场景或单元配图时，需以这三张为风格参考图生成，并遵循同一水彩 + 墨线、无人物主体、无文字、低饱和的要求。

## 9. 页面开发约束

- 不擅自为单个页面另起一套视觉体系；颜色、字号、圆角、阴影只能引用本文档与 `src/index.css` 中的 token。
- 每屏只保留一个 `default` 主按钮；其余操作降级为 `secondary`、`outline`、`ghost`；危险操作必须二次确认。
- 状态反馈：成功 / 失败 / 完成优先用 Toast、Badge、进度变化表达；弹窗只用于危险确认和必要引导。
- 空数据、加载中、加载失败三种状态必须显式处理，优先复用 `EmptyState` 与 `Loading` 系列组件。
- 阶段三及之后的正式页面统一通过 `AppShell` 渲染，并复用 `PageHeader` 与本文档组件，不再新增独立布局。

## 10. 设计规范预览页

- 开发环境专属路由：`/design`（`src/pages/design/index.tsx`）。
- 仅在 `npm run dev` 时由路由条件 `import.meta.env.DEV` 注册；生产构建不包含该页面与入口。
- 预览页包含：色彩系统、字体层级、圆角与阴影、Button、Card、Badge、Input 系列、ProgressBar / ProgressRing、Modal、EmptyState、Loading、Toast 以及三张场景插画样张。
- 首页在开发环境下也会显示「设计规范预览（开发）」入口按钮。

## 11. 相关文件

- 主题 token：`src/index.css`
- 基础控件：`src/components/ui/`（button、card、badge、progress、dialog、input、textarea、label、checkbox、switch、skeleton、separator）
- 业务通用组件：`src/components/common/`（progress-bar、progress-ring、modal、empty-state、loading）
- 布局组件：`src/components/layout/`（sidebar、navbar、mobile-tab-bar、page-header、brand、nav-items、phase-placeholder）
- 应用外壳：`src/layouts/app-shell.tsx`
- 全局 Toast：`src/App.tsx`（挂载 `<Toaster />`）、`src/lib/toast.ts`
- 预览页：`src/pages/design/index.tsx`
- 场景插画：`public/images/scenes/`
