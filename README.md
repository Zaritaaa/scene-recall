# SceneRecall

> Don't Just Learn Words. Live the Language.

[![License: MIT](https://img.shields.io/badge/License-MIT-B45E2E.svg)](LICENSE)
[![React](https://img.shields.io/badge/React-19.3.1-149ECA.svg)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-7.1.2-3178C6.svg)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8.4.6-646CFF.svg)](https://vite.dev/)

SceneRecall 是一个以真实生活场景为组织单位、以词汇积累为基础、以语言实际应用为目标的英语学习 Web 平台（MVP，游客模式，数据保存在本地浏览器）。

## 在线体验

- **GitHub Pages**：<https://zaritaaa.github.io/scene-recall/>

> 首次打开为游客模式，学习数据保存在当前浏览器的 IndexedDB 中，无需注册登录。

## 功能亮点

- **场景化学习**：15 个真实生活场景，咖啡店 6 个单元完整精编，按「导入 → 单词 → 短语 → 句子 → 模拟 → 总结」六步学习。
- **词汇与单词本**：CET-4 / CET-6 / IELTS 三本词书（84 个精编单词），支持发音、收藏、掌握程度标记与搜索筛选。
- **情景模拟**：连续 3 轮对话任务（选择题 + 填空题），即时判分、解析反馈、正确率统计与刷新续做。
- **间隔复习**：简化 SM-2 调度，到期单词按记忆节奏复习，连续答对进入「已掌握」。
- **学习数据**：累计掌握词汇、每日有效学习时长、连续学习天数、已完成场景与词书进度，全部来自真实学习记录。
- **本地优先**：无需注册登录，学习数据保存在浏览器 IndexedDB；已规划 Supabase 云端架构（[docs/backend-architecture.md](docs/backend-architecture.md)）。
- **响应式设计**：PC、平板与手机浏览器均可使用，温暖清爽的燕麦奶油色设计系统。

## 界面预览

| 首页                               | 场景地图                                    |
| ---------------------------------- | ------------------------------------------- |
| ![首页](docs/screenshots/home.png) | ![场景地图](docs/screenshots/scenarios.png) |

## 当前进度

- [x] 阶段一：项目初始化与技术架构
- [x] 阶段二：UI 设计规范与公共组件
- [x] 阶段三：首页与基础导航
- [x] 阶段四：词汇学习与个人单词本（功能完成；4A 首批 84 个精编单词已导入，4B 批量扩充待确认后继续）
- [x] 阶段五：场景地图与场景学习（15 个场景地图 + 咖啡店完整 6 单元样板；餐厅 / 机场可查看详情，单元精编中）
- [x] 阶段六：情景模拟
- [x] 阶段七：学习数据与复习系统（间隔复习 V1、My Learning 学习数据页、D8 有效学习时长统计均已完成）
- [x] 阶段八：数据持久化、整体测试与部署（GitHub Pages 已上线：<https://zaritaaa.github.io/scene-recall/>）

> 词书内容说明：阶段四 A 已导入 84 个精编单词（CET-4 / CET-6 / IELTS 各 30 词，6 个单词跨词书共享）。音标与中文释义参考 ECDICT（MIT），场景例句、常用搭配与场景关联为自编内容；原始词典文件不进入本仓库，详见 [docs/third-party/README.md](docs/third-party/README.md)。
>
> 场景内容说明：场景地图共 15 个场景（5 个类别 × 3 个）。目前咖啡店已完整精编 6 个学习单元（导入 / 单词 / 短语 / 句子 / 模拟 / 总结）；餐厅、机场可进入详情页查看真实关联词汇，学习单元正在精编中；其余 12 个场景显示“即将上线”，暂不可进入。
>
> 模拟与复习说明：咖啡店 6 个单元均可从场景详情头部或单元卡片进入独立情景模拟 `/simulation/:sceneId/:unitId`，连续完成 3 轮对话任务，支持刷新续做、可见期间计时与历史成绩保留；独立模拟不会改变单元学习进度和单词掌握状态。间隔复习 `/vocabulary/review` 已上线，到期单词按简化 SM-2 动态调度（连续答对 4 次进入“已掌握”，答错回退并缩短间隔，已掌握单词到期后同样进入待复习）。
>
> 学习数据说明：My Learning 学习数据页 `/my-learning` 展示累计掌握词汇、每日有效学习时长与近 7 天趋势、连续学习天数、已完成场景与词书进度，全部来自本机真实记录；无记录时显示真实的 0 与起点引导，不生成占位数据。D8 有效学习时长在单词学习、间隔复习答题、场景单元学习与进行中的独立情景模拟里自动统计：有操作才累计、60 秒无操作自动暂停、切到后台或离开页面即停、每 5 秒自动保存、跨零点按本地日期归属当天。

## 设计系统

- 统一设计规范（色彩、字体、间距、圆角、组件用法、场景插画规范）见 [docs/ui-design-system.md](docs/ui-design-system.md)。
- 开发环境运行 `npm run dev` 后访问 `http://localhost:5173/design`，可查看全部色彩、字体层级、公共组件与三张场景插画样张（咖啡店 / 餐厅 / 机场）。该页面仅在开发环境注册，不会进入生产构建。

## 数据访问层

- 页面与业务服务不直接操作 LocalStorage 或 IndexedDB，统一通过 `getDataAccess()`（[src/data/index.ts](src/data/index.ts)）访问数据；未来接入 Supabase 时只需替换该入口装配的内容 / 用户 provider，页面与业务编排保持不变。
- 12 个实体：基础内容为只读静态源（Words 84、Wordbooks 3、WordbookWords 90、Scenarios 15、ScenarioUnits 6、ScenarioWords 43、Phrases 18、Sentences 18、Exercises 18），运行期不写入；用户学习数据保存在本机 IndexedDB（UserWords 主键 `wordId` 全局唯一、UserScenarios 沿用单元级记录 `sceneId + unitId`、StudySessions 支持新增 / 按 id 与区间查询 / 更新 / 删除，另有画像、复习日志、模拟记录与每日统计）。
- 所有仓储接口均为异步 Promise，静态内容与用户学习数据分开保存；刷新后从本地数据库恢复。删除学习记录只删除记录本身，不回滚历史 `dailyStats`。
- 第二阶段 Supabase 后端架构已形成规划文档（[docs/backend-architecture.md](docs/backend-architecture.md)）：涵盖数据库表结构、表关系、公共内容与用户数据隔离、Supabase Authentication、RLS 策略、游客数据迁移与本地缓存同步机制。**当前仅完成规划，未安装 Supabase、未接入真实云端，现有本地学习功能保持不变。**

## 技术栈（阶段一实际安装版本）

| 类别             | 选型                                                      | 版本                                                                |
| ---------------- | --------------------------------------------------------- | ------------------------------------------------------------------- |
| 界面框架         | React + React DOM                                         | 19.3.1                                                              |
| 语言             | TypeScript                                                | 7.1.2                                                               |
| 构建工具         | Vite                                                      | 8.4.6                                                               |
| 样式             | Tailwind CSS + @tailwindcss/vite                          | 4.3.5                                                               |
| 组件             | shadcn/ui（Radix 底座，nova 预设）+ lucide-react + sonner | shadcn 4.24.1 / radix-ui 1.9.1 / lucide-react 1.96.0 / sonner 2.0.8 |
| 路由             | React Router                                              | 8.5.5                                                               |
| 本地数据库       | Dexie（IndexedDB）+ dexie-react-hooks                     | 4.4.7 / 4.4.0                                                       |
| 数据校验         | Zod                                                       | 4.6.7                                                               |
| 测试             | Vitest + fake-indexeddb                                   | 5.1.2 / 6.2.9                                                       |
| 代码检查与格式化 | oxlint + Prettier                                         | 1.99.0 / 3.10.3                                                     |
| 脚本运行         | tsx                                                       | 4.23.16                                                             |

预留（第一版不安装、不启用）：Supabase（云端数据库与账号）、预录音频（内容数据中的 `audioUrl` 字段）。

## 环境要求

- Node.js 26 LTS（建议使用 [Node.js 官网](https://nodejs.org/) 安装包或版本管理工具安装）
- npm 11.x（随 Node.js 附带）

新开终端后可用 `node -v` 与 `npm -v` 确认版本。

## 常用命令

| 命令                       | 作用                                                                                                         |
| -------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `npm run dev`              | 启动本地开发服务器（默认 http://localhost:5173）                                                             |
| `npm run build`            | 类型检查 → 内容校验 → 生产构建（基础路径 `/scene-recall/`，输出到 `dist/` 并生成 `404.html` 与 `.nojekyll`） |
| `npm run preview`          | 本地预览生产构建（http://localhost:4173/scene-recall/）                                                      |
| `npm run typecheck`        | TypeScript 类型检查                                                                                          |
| `npm run lint`             | oxlint 代码检查                                                                                              |
| `npm run test`             | 运行 Vitest 单元测试                                                                                         |
| `npm run validate:content` | 校验静态内容数据（字段、id 唯一性、引用关系、模拟题规则与派生实体一致性）                                    |
| `npm run format`           | Prettier 格式化代码                                                                                          |

## 部署

- 公开站点：<https://zaritaaa.github.io/scene-recall/>（GitHub Pages 项目站点，基础路径 `/scene-recall/`）。
- 分支分工：`main` 分支保存源代码；`gh-pages` 分支保存 `npm run build` 生成的静态产物（含 `404.html` 单页路由回退与 `.nojekyll`）。
- 更新站点：修改代码并运行 `npm run build` 后，将 `dist/` 内容更新到 `gh-pages` 分支，GitHub Pages 会自动重新发布。
- 本地开发仍使用 `npm run dev`（http://localhost:5173），不受 `/scene-recall/` 部署路径影响。

## 目录结构

```
public/images/scenes/   场景插画（咖啡店 / 餐厅 / 机场）
public/images/words/    单词主题插画（学习 / 工作 / 日常生活）
scripts/                开发脚本（内容校验、GitHub Pages 404 回退生成）
src/
  main.tsx, App.tsx     入口与全局挂载（含全局 Toaster）
  index.css             Tailwind + 设计系统主题 token（唯一主题来源）
  router/               路由表（/design 仅开发环境注册）
  layouts/              AppShell（PC 侧边栏 / 移动端顶部导航与底部标签栏）
  lib/                  工具函数（cn 类名合并、toast 轻提示封装、静态资源基础路径拼接）
  pages/                页面（按模块分目录；design/ 为开发环境设计规范预览）
  components/ui/        shadcn/ui 基础组件（已按主题化规范调整）
  components/layout/    布局类组件（Sidebar / Navbar / MobileTabBar / PageHeader 等）
  components/common/    业务通用组件（ProgressBar / ProgressRing / Modal / EmptyState / Loading）
  features/             复杂功能的专属组件（首页、首次引导、词汇模块、场景地图与场景学习六步组件、独立情景模拟、间隔复习、My Learning 数据卡片）
  services/             纯业务规则与数据编排：首页汇总、每日目标、统计、词汇学习、间隔复习调度与持久化、场景地图与单元学习、独立情景模拟、My Learning 汇总、有效学习时长状态机与学习会话持久化、发音
  data/index.ts         统一数据访问入口 getDataAccess()（未来接入 Supabase 的唯一装配切换点）
  data/contracts/       内容仓储与用户数据仓储接口（DataAccess 契约）
  data/providers/       本地实现：只读静态内容 provider + IndexedDB 用户数据 provider
  data/db/              Dexie 数据库定义与迁移（v3：模拟记录表、连续答对字段与 studySessions）
  data/repositories/    底层 IndexedDB 仓储（词书 / 场景内容、用户画像、学习统计、单词进度、复习日志、单元进度、模拟记录、学习会话），仅由 provider 内部引用
  data/content/         静态内容：词书 / 单词（分批 shard）/ 场景 / 单元 / 校验 schema
  hooks/                自定义 hooks（首页汇总、词书概览、单词学习、我的单词本、间隔复习、场景地图、场景详情、单元学习、情景模拟、My Learning、有效学习时长计时、语音朗读）
  types/                统一类型定义（content.ts / progress.ts / home.ts / vocabulary.ts / scenario.ts / review.ts / simulation.ts / learning.ts）
tests/                  单元测试（统计与首页、数据库迁移、词汇规则与持久化、场景地图与单元学习、间隔复习、独立情景模拟、统一数据层、D8 有效学习时长、My Learning）
docs/                   产品文档、设计规范、决策记录与第三方许可（third-party/）
```

## 文档

- [docs/SceneRecall-PRD-V1.0.md](docs/SceneRecall-PRD-V1.0.md) — 产品需求文档
- [docs/ui-design-system.md](docs/ui-design-system.md) — UI 设计规范与公共组件说明
- [docs/decisions.md](docs/decisions.md) — 已确认的产品与技术决策（D1–D13、阶段一环境记录、阶段二至阶段七实现记录）
- [docs/backend-architecture.md](docs/backend-architecture.md) — 第二阶段 Supabase 后端架构规划（仅规划，尚未接入真实云端）
- [docs/third-party/README.md](docs/third-party/README.md) — 第三方内容使用说明（ECDICT MIT 许可与插画说明）

## 开源协议

本项目基于 [MIT License](LICENSE) 开源，Copyright © 2026 Zarita。第三方内容说明见 [docs/third-party/README.md](docs/third-party/README.md)。
