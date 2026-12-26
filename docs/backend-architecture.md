# SceneRecall 第二阶段后端架构规划（Supabase）

> 状态：**规划确认稿，尚未接入真实云端服务**
>
> 本文档只定义未来云端架构与兼容方案。当前项目仍然是不安装 Supabase、不需要注册登录的本地游客版；现有页面、本地数据库与学习功能不因本文档发生改变。

## 1. 目标与设计原则

### 1.1 要支持的云端能力

- 用户注册与登录
- 用户身份认证
- 云端数据库
- 用户学习记录云端保存
- 多设备数据同步

### 1.2 不在本轮实现的范围

- 真实 Supabase 项目创建、依赖安装、云端读写接入
- 微信登录（后续可扩展的 OAuth 登录方式）
- 后续计划中的 Daily English、AI 对话、社区、会员等产品功能
- 内容管理后台

### 1.3 与当前本地架构的关系

当前统一数据入口是 `src/data/index.ts` 的 `getDataAccess()`，返回 `{ content, user }`：

- `content`：公共静态内容，只读，当前由 `localContentProvider` 从内置内容源和派生实体提供。
- `user`：用户学习数据，可写，当前由 `localUserProvider` 包装浏览器 IndexedDB（Dexie v3）提供。

未来接入 Supabase 时，页面、hooks 和 services 的调用方式保持不变，只新增实现同一套 `ContentRepository` / `UserDataRepository` 接口的云端与同步适配器，并在 `getDataAccess()` 处完成切换。也就是说：

**本地存储是现在的唯一实现，云端同步是未来通过同一接口接入的新实现，两者共享同一套业务数据结构和规则。**

### 1.4 关键原则

1. **本地优先（Local-first）**：游客模式完全离线可用；登录后本地缓存仍是即时读写层，云端在后台同步。
2. **公共内容只读、用户数据私有**：两者使用不同的数据库 schema、权限和访问策略。
3. **保持现有 ID、枚举与日期口径不变**：单词 ID、场景 ID、单元 ID、状态值、`YYYY-MM-DD` 本地日期键全部沿用，避免历史学习记录失配。
4. **事实型数据只追加，进度型数据不回退**：学习时长、复习日志不覆盖；单词掌握、单元完成等进度合并时不能倒退。
5. **写操作幂等**：离线重试、弱网重试、游客数据重复导入都不能造成重复计数。
6. **最小权限**：浏览器端永远不持有 Supabase 服务端管理密钥；用户数据只能通过登录身份与数据库行级安全策略访问。

---

## 2. 数据库表结构

### 2.1 Schema 规划

| Schema | 用途 | 客户端权限 |
| --- | --- | --- |
| `content` | 公共学习内容，只读 | 未登录访客与登录用户只读 |
| `learning` | 用户私有学习数据 | 仅登录用户读写自己的数据；未登录访客无权限 |

> 第一阶段云端上线时，客户端仍可继续使用内置静态内容（加载快、离线可用），云端 `content` 表与静态内容保持同一套 ID 与结构，后续需要远程更新内容时再切换内容来源。

### 2.2 公共内容区（`content` schema）

公共内容严格镜像现有静态内容实体与派生实体，主键继续使用现有业务 ID（文本），不改成新的自增 ID。

| 表 | 对应实体 / 用途 | 关键字段 | 说明 |
| --- | --- | --- | --- |
| `content.scene_categories` | 场景分类（5 类） | `id` PK, `name`, `description`, `sort_order` | 供场景表引用 |
| `content.words` | Words | `id` PK, `text`, `phonetic`, `meanings jsonb`, `examples jsonb`, `collocations text[]`, `image_url`, `audio_url`, `tags text[]`, `content_version` | 结构与 `Word` 类型一致 |
| `content.wordbooks` | Wordbooks | `id` PK, `name`, `description`, `sort_order`, `content_version` | 词书基本信息 |
| `content.wordbook_words` | WordbookWords | PK `(wordbook_id, word_id)`, `sort_order` | `sort_order` 从 1 开始，对应 `WordbookWord.order` |
| `content.scenarios` | Scenarios | `id` PK, `category_id`, `name`, `name_zh`, `description`, `cover_image`, `theme_color`, `sort_order`, `status`, `content_version` | `status` 仅 `available` / `coming_soon`；`unitIds` 由单元表按顺序派生 |
| `content.scene_units` | ScenarioUnits | `id` PK, `scene_id`, `sort_order`, `title`, `title_zh`, `intro jsonb`, `words jsonb`, `content_version` | `words` 保存本单元 `UnitWord[]`（wordId / sense / example），发布前用内容校验脚本检查引用；`id` 全局唯一 |
| `content.scenario_words` | ScenarioWords | PK `(scene_id, word_id)` | 多对多关系；同一单词可关联多个场景 |
| `content.phrases` | Phrases | `id` PK, `scene_id`, `unit_id`, `sort_order`, `en`, `zh`, `usage`, `example_en`, `example_zh` | `id` 保持现有稳定格式 `${unitId}:phrase-${n}` |
| `content.sentences` | Sentences | `id` PK, `scene_id`, `unit_id`, `sort_order`, `en`, `zh`, `context` | `id` 保持现有格式 `${unitId}:sentence-${n}` |
| `content.exercises` | Exercises | `id` PK, `scene_id`, `unit_id`, `sort_order`, `listen_first`, `turns jsonb`, `question jsonb`, `related_word_ids text[]` | `id` 使用模拟回合全局唯一 id（如 `u1-drink-choice`），与现有派生规则一致 |
| `content.content_meta` | 内容版本 | `id` PK（固定 `current`）, `version`, `published_at`, `notes` | 客户端用它判断缓存内容是否需要刷新；与当前 `CONTENT_VERSION` 对应 |

**发布与校验**：现有 `scripts/validate-content.ts` 的校验规则（ID 唯一、跨表引用、单元单词属于该场景、模拟回合 ID 全局唯一、派生实体计数）继续作为内容进入 `content` 表前的准入门槛。

### 2.3 用户数据区（`learning` schema）

用户数据表全部带 `user_id uuid`，归属 `auth.users(id)`，账号删除时级联删除（`on delete cascade`）。

#### 同步通用字段

可同步的 `learning` 表统一包含以下字段（下文表格中不重复展开）：

| 字段 | 类型 | 作用 |
| --- | --- | --- |
| `user_id` | `uuid not null` | 数据归属，默认 `auth.uid()`，对应 `auth.users(id)` |
| `created_at` | `timestamptz not null default now()` | 首次写入时间 |
| `updated_at` | `timestamptz not null` | 业务最后修改时间（沿用本地已有 ISO 时间字段） |
| `server_version` | `bigint not null` | 服务端写入时生成单调递增版本号，用于增量拉取；由数据库触发器/函数维护 |
| `deleted_at` | `timestamptz null` | 墓碑标记，用于把删除同步到其它设备；仅支持删除的表包含此字段 |

> 只有客户端在本地产生的业务时间（如 `updated_at`、`lastReviewedAt`）用于业务合并；`server_version` 由服务端生成，用于可靠的增量同步游标，不依赖设备时钟。

#### 表清单

| 表 | 对应当前本地数据 | 主键 / 唯一约束 | 关键字段 |
| --- | --- | --- | --- |
| `learning.profiles` | `profile`（用户画像） | PK `user_id` | `learning_goals text[]`, `english_level`, `active_wordbook_id`, `daily_new_word_goal`（1–100，默认 20）, `daily_minutes_goal`（5–120，默认 15）, `onboarding_completed`, `content_version`；不放 `id='local'`，身份统一由 `user_id` 表达 |
| `learning.user_words` | `wordProgress`（UserWords） | PK `(user_id, word_id)` | `phase`（`learning` / `familiar` / `mastered`）, `is_favorite`, `favorited_at`, `first_learned_at`, `first_learned_date`（本地日期，用于每日统计）, `last_studied_at`, `last_reviewed_at`, `next_review_at`, `interval_days`, `ease_factor`, `consecutive_correct`, `lapses`, `correct_count`, `wrong_count`, `last_source`；支持删除（墓碑） |
| `learning.user_scenarios` | `unitProgress`（UserScenarios，单元级记录） | PK `(user_id, scene_id, unit_id)` | `status`（`in_progress` / `completed`）, `current_step`（1–6）, `completed_steps smallint[]`, `best_simulation_score`, `last_simulation_score`, `attempts`, `simulation_answers jsonb`, `started_at`, `completed_at`, `completed_date`（本地日期，仅首次完成时写入，用于每日统计）；支持删除（墓碑）。**不新增场景进度主表**，场景总进度继续由单元记录派生 |
| `learning.study_sessions` | `studySessions`（StudySessions） | PK `id uuid`（客户端生成，离线也能唯一） | `type`（`vocabulary` / `review` / `scene_unit` / `simulation`）, `started_at`, `ended_at`, `effective_seconds`, `scene_id`, `unit_id`, `words_learned`, `words_reviewed`, `simulation_correct`, `simulation_total`；本地自增数字 id 在同步层映射为 UUID |
| `learning.study_time_days` | 有效学习时长按日期拆分（对应现有 `addEffectiveTime` 的事务写入） | PK `id uuid`；`op_id` 唯一 | `session_id`（可为空，游客历史导入时无对应会话）, `study_date date`, `effective_seconds`, `source`（`session` / `guest_import`）, `op_id`；每个学习会话可对应多天，跨零点归属准确；只追加，不改写 |
| `learning.daily_stats` | `dailyStats`（每日汇总） | PK `(user_id, date)` | `effective_seconds`, `words_learned`, `words_reviewed`, `units_completed`, `scenes_completed`, `simulation_correct`, `simulation_total`；结构与本地 `DailyStats` 完全一致。**只由服务端函数原子维护，客户端只读** |
| `learning.review_logs` | `reviewLogs`（复习日志） | PK `id uuid`（客户端生成） | `word_id`, `reviewed_at`, `reviewed_date`（本地日期）, `result`（`forgot` / `hard` / `good` / `easy`）, `source`, `previous_interval_days`, `next_interval_days`, `previous_phase`, `next_phase`, `consecutive_correct_before`, `consecutive_correct_after`, `next_review_at`；只追加，不更新、不删除 |
| `learning.simulation_attempts` | `simulationAttempts`（模拟记录） | PK `id uuid`（客户端生成） | `scene_id`, `unit_id`, `status`（`in_progress` / `completed`）, `answers jsonb`, `total_questions`, `correct_count`, `wrong_count`, `accuracy`, `involved_word_ids text[]`, `started_at`, `updated_at`, `completed_at`, `completed_date`（本地日期）, `duration_seconds`；支持删除（墓碑） |
| `learning.sync_operations` | 同步幂等记录（仅云端） | PK `op_id uuid` | `user_id`, `operation`, `applied_at`, `result jsonb`；用于保证同一个操作重复推送时只生效一次（学习时长累加、复习计数、模拟完成统计、游客导入等） |

> `content` 与 `learning` 之间的 `word_id` / `scene_id` / `unit_id` 保持相同的业务 ID，但**不建立跨 schema 外键**：这样公共内容可以独立发布和升级，不会被用户历史记录阻塞；引用有效性由内容校验、RPC 校验和稳定的内容版本共同保证。用户数据内部通过 `auth.users` 级联保证账号删除时清理干净。

### 2.4 十二个实体与云端表对应关系

| 现有实体 | 类别 | 云端表 |
| --- | --- | --- |
| Words | 公共内容 | `content.words` |
| Wordbooks | 公共内容 | `content.wordbooks` |
| WordbookWords | 公共内容 | `content.wordbook_words` |
| Scenarios | 公共内容 | `content.scenarios` |
| ScenarioUnits | 公共内容 | `content.scene_units` |
| ScenarioWords | 公共内容 | `content.scenario_words` |
| Phrases | 公共内容 | `content.phrases` |
| Sentences | 公共内容 | `content.sentences` |
| Exercises | 公共内容 | `content.exercises` |
| UserWords | 用户数据 | `learning.user_words` |
| UserScenarios | 用户数据 | `learning.user_scenarios` |
| StudySessions | 用户数据 | `learning.study_sessions` + `learning.study_time_days` |

此外，用户数据还包含现有契约里的画像、每日统计、复习日志、模拟记录（`user_profiles` / `daily_stats` / `review_logs` / `simulation_attempts`），My Learning 的五项指标继续由 `src/services/my-learning.ts` 从这些记录实时汇总，**不单独建表**。

---

## 3. 数据表关系

### 3.1 公共内容关系

```mermaid
erDiagram
  SCENE_CATEGORIES ||--o{ SCENARIOS : "分类"
  WORDBOOKS ||--o{ WORDBOOK_WORDS : "包含"
  WORDS ||--o{ WORDBOOK_WORDS : "被收录"
  WORDS ||--o{ SCENARIO_WORDS : "关联场景"
  SCENARIOS ||--o{ SCENARIO_WORDS : "关联单词"
  SCENARIOS ||--o{ SCENE_UNITS : "包含单元"
  SCENE_UNITS ||--o{ PHRASES : "包含短语"
  SCENE_UNITS ||--o{ SENTENCES : "包含句子"
  SCENE_UNITS ||--o{ EXERCISES : "包含模拟题"
```

- 词书 ↔ 单词：多对多，顺序由 `wordbook_words.sort_order` 决定。
- 场景 ↔ 单词：多对多，同一单词可关联多个场景（如 `menu` 同时属于咖啡店与餐厅）。
- 场景 → 单元 → 短语 / 句子 / 模拟题：一对多，全部按 `sort_order` 排序；模拟回合 id 全局唯一。
- 场景 `unitIds` 由 `scene_units` 按顺序派生，不重复存数组。

### 3.2 用户数据关系

```mermaid
erDiagram
  AUTH_USERS ||--|| USER_PROFILES : "一人一份画像"
  AUTH_USERS ||--o{ USER_WORDS : "单词进度"
  AUTH_USERS ||--o{ USER_SCENARIOS : "单元进度"
  AUTH_USERS ||--o{ STUDY_SESSIONS : "学习会话"
  STUDY_SESSIONS ||--o{ STUDY_TIME_DAYS : "按日期拆分"
  AUTH_USERS ||--o{ DAILY_STATS : "每日汇总"
  AUTH_USERS ||--o{ REVIEW_LOGS : "复习日志"
  AUTH_USERS ||--o{ SIMULATION_ATTEMPTS : "模拟记录"
  AUTH_USERS ||--o{ SYNC_OPERATIONS : "幂等操作"
```

- `auth.users` 是唯一身份根；所有用户数据按 `user_id` 归属。
- `user_words` 以 `(user_id, word_id)` 唯一：同一单词无论出现在多少场景、词书或单元，在全局只有一条学习记录，因此掌握词汇不会被重复统计。
- `user_scenarios` 以 `(user_id, scene_id, unit_id)` 唯一；场景完成数、学习进度由单元记录派生，与本地口径一致。
- `study_sessions` 是一段学习的会话汇总；`study_time_days` 记录这段会话在各本地日期的有效秒数增量，跨零点时一个会话可以对应多天。
- `daily_stats` 按 `(user_id, date)` 唯一，字段与本地 `DailyStats` 一一对应，由服务端在同一事务中随事实写入原子累计。
- `review_logs` 和 `study_time_days` 是只追加事实表；`user_words`、`user_scenarios`、`simulation_attempts` 是状态表；`profiles` 是设置表。

---

## 4. 公共内容与用户数据的隔离方式

采用**数据库 schema 隔离 + 权限隔离 + 行级安全策略隔离 + 写路径隔离**四层：

| 隔离层 | 公共内容 `content` | 用户数据 `learning` |
| --- | --- | --- |
| Schema | 独立 `content` schema | 独立 `learning` schema |
| 表是否含 `user_id` | 不含 | 所有表都含 `user_id` |
| 数据库授权 | 只授予 `select` 给 `anon`、`authenticated` | 不授予 `anon`；只允许 `authenticated` 读取本人数据；写入通过受控 RPC |
| RLS 策略 | 只读策略：所有人可读 | 仅本人可读写：`auth.uid() = user_id` |
| 写入方式 | 仅服务端 `service_role` / 后台发布脚本 | 客户端通过 `security definer` RPC 写入并同步维护每日统计 |
| 客户端密钥 | 只使用 Supabase 匿名公钥（`anon key`） | 同左；**任何客户端代码都不使用 `service_role` 密钥** |

产品含义：

- 公共学习内容对所有访客开放，不需要登录也能看；任何人都不能通过浏览器篡改公共内容。
- 登录用户 A 即使知道用户 B 的主键，也无法读取或修改 B 的记录（由 RLS 拒绝）。
- 游客不登录时完全不访问 `learning` schema；本地游客数据只存在本机浏览器。
- 公共内容是“内容库”，用户数据是“个人学习档案”，二者互不混表、互不授权。

---

## 5. Supabase Authentication 认证方案

### 5.1 登录方式

| 阶段 | 方式 | 说明 |
| --- | --- | --- |
| 第一阶段云端版本 | 邮箱 + 密码 | 先满足 PRD 的“用户注册账密”与跨设备同步；按 Supabase Auth 内置密码策略与邮箱验证配置执行 |
| 后续扩展 | 微信登录 / 其它 OAuth | 复用同一 `auth.users` 与 `user_id`，不改变业务表结构；需在微信开放平台与 Supabase 侧补充配置后再启用 |

- 不启用“匿名登录”作为云端游客：游客模式继续是纯本地模式，避免未来产生大量匿名云端账号与迁移歧义。
- 登录入口只负责身份认证、云同步开关与账号设置；**不登录也可以完整使用全部学习功能**。
- 密码找回、邮箱验证、登录限流使用 Supabase Auth 自带能力，不在业务表存储密码或验证码。

### 5.2 身份与档案初始化

- Supabase Auth 的 `auth.users.id` 是唯一用户标识，所有用户数据表通过 `user_id` 关联。
- 在 `auth.users` 新增用户后，通过数据库触发器自动创建一条 `learning.profiles` 默认记录（默认目标 20 词 / 15 分钟，`onboarding_completed = false`）；若因异常缺失，首次读取时也可补建，保证一人一份档案。
- 用户 ID 由 `auth.uid()` 在数据库内获取，**不信任客户端传入的 `user_id`**。

### 5.3 会话管理

- Supabase 客户端负责保存访问令牌与刷新令牌；访问令牌短期有效并自动刷新。
- 页面加载、窗口重新获得焦点、网络重连时由认证状态驱动同步器工作。
- 退出登录：清除本机登录令牌与当前账号缓存（不删除云端数据），回到本地游客模式；本地游客空间独立保存，不与账号数据混用。
- 删除账号：由服务端/管理流程删除 `auth.users` 行，`learning` 下所有用户数据通过 `on delete cascade` 清理；公共内容不受影响。

### 5.4 认证相关安全约束

- 浏览器只使用公开的 `anon key`；`service_role` 密钥只能存在于服务端管理任务中，禁止出现在前端代码、构建产物或版本库。
- 所有 RPC 内部必须校验 `auth.uid()` 非空，并只操作 `auth.uid()` 对应的数据；不接受“替别人写入”的参数。
- 不把角色、权限或用户 ID 放到客户端可修改的 `user_metadata` 中作为授权依据。

---

## 6. Row Level Security 数据访问策略

> 原则：**默认拒绝，仅显式授权允许**。`learning` 所有表启用 RLS；`content` 表也启用 RLS 并只开放只读策略。

### 6.1 策略矩阵

| 表范围 | 角色 | SELECT | INSERT / UPDATE / DELETE |
| --- | --- | --- | --- |
| `content.*` | `anon`、`authenticated` | 允许（`using (true)`） | 不授予策略与表权限，全部拒绝 |
| `content.*` | `service_role` | 允许 | 允许（仅后台内容发布使用） |
| `learning.profiles`、`user_words`、`user_scenarios`、`study_sessions` | `authenticated` | 仅本人：`user_id = auth.uid()` | 仅本人记录；实际由 RPC 写入，表级写权限不直接授予客户端 |
| `learning.study_time_days`、`review_logs` | `authenticated` | 仅本人 | 只追加（由 RPC 写入）；不开放更新、删除 |
| `learning.simulation_attempts` | `authenticated` | 仅本人 | 仅本人；由 RPC 写入；支持逻辑删除（`deleted_at`） |
| `learning.daily_stats` | `authenticated` | 仅本人 | **客户端只读**，只能由服务端 RPC 原子更新 |
| `learning.sync_operations` | `authenticated` | 仅本人（可选，用于排障） | 不直接开放，由 RPC 内部读写 |
| `learning.*` | `anon` | 无权限 | 无权限 |

### 6.2 核心 RLS 策略示例

```sql
-- 公共内容：只读
alter table content.words enable row level security;

create policy "content words are readable by everyone"
  on content.words
  for select
  to anon, authenticated
  using (true);

revoke all on content.words from anon, authenticated;
grant select on content.words to anon, authenticated;

-- 用户数据：本人读写策略（示例：user_words）
alter table learning.user_words enable row level security;

create policy "owner can select own words"
  on learning.user_words
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "owner can insert own words"
  on learning.user_words
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "owner can update own words"
  on learning.user_words
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "owner can delete own words"
  on learning.user_words
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);
```

其余用户表按同一模板配置，并按 6.1 的矩阵收紧权限：`daily_stats`、`sync_operations` 和只追加表不授予客户端直接写权限；客户端更新统一走 RPC。

### 6.3 写入 RPC 与幂等策略

客户端写操作统一调用 `security definer` 函数，例如：

- `save_word_progress(p_op_id, p_record, p_count_new_word_date)`
- `save_unit_progress(p_op_id, p_record, p_unit_completion)`
- `save_review_result(p_op_id, p_progress, p_log, p_reviewed_date)`
- `persist_effective_time(p_op_id, p_session_id, p_session, p_deltas_by_date, p_at)`
- `save_simulation_attempt(p_op_id, p_attempt, p_simulation_summary)`
- `delete_user_word` / `delete_user_scenario` / `delete_study_session` / `delete_simulation_attempt`（均带 `p_op_id`）
- `import_guest_data(p_batch_id, p_payload)`

统一约束：

1. 函数必须使用 `security definer` 并固定 `set search_path = ''`，避免搜索路径劫持。
2. 函数内部先取 `v_user_id := auth.uid()`；为空直接抛错；所有读写都绑定 `v_user_id`。
3. 使用 `learning.sync_operations(op_id)` 做幂等检查：同一个 `op_id` 重试只返回首次结果，不重复写入或累加统计。
4. 实体写入与 `daily_stats` 加法在同一事务内完成，对应本地 `src/data/repositories` 中已有的事务口径（例如首次学习单词才 `wordsLearned + 1`、单元首次完成才 `unitsCompleted + 1`、模拟完成才累加模拟统计）。
5. 对所有输入做类型、长度、数值范围、枚举和状态迁移校验；数据库约束（`check`、`foreign key`）作为第二道防线。
6. 函数执行权限：`revoke all ... from public, anon`，只 `grant execute ... to authenticated`；内容发布相关函数只授予服务端角色。

### 6.4 访问策略验证要求（未来实施时）

上线前必须用两个测试账号验证：

- 账号 A 不能 `select` / `insert` / `update` / `delete` 账号 B 的任何 `learning` 行。
- 未登录访客只能读 `content`，不能读取或写入 `learning`。
- 同一个 `op_id` 重复调用只生效一次；伪造 `user_id` 或跨用户引用被拒绝。
- 前端构建产物中搜索不到 `service_role` 密钥。

---

## 7. 本地游客数据迁移到云端账号的方案

### 7.1 触发时机与用户选择

只有用户主动注册或登录后才涉及迁移；游客模式本身不弹窗、不强制登录。登录成功后：

1. 读取本机游客数据数量（单词、单元、学习会话、复习、模拟、每日统计）与云端账号已有数据数量。
2. 展示迁移预览，让用户明确选择：
   - **合并到云端（推荐）**：把本机游客数据上传并与账号已有数据合并。
   - **仅使用云端**：不导入本机游客数据；本机游客空间继续保留，之后可在设置中手动选择导入。
   - **取消登录/暂不迁移**：不改变任何一侧数据。
3. 对“合并”或“仅使用云端”这类涉及数据取舍的操作，迁移前在本地生成一份游客数据快照备份（未来与 D12 的“导出 / 导入学习数据 JSON”复用同一格式）。

### 7.2 迁移步骤（合并模式）

1. **锁定与建批次**：客户端生成迁移批次 `batch_id` 和分片 `op_id`，写入本地迁移状态；迁移过程中避免重复触发。
2. **云端写入**：调用 `learning.import_guest_data`（按需分片），在同一个事务/幂等批次中依次写入：
   1. `profiles`：账号无画像则使用游客画像（含学习方向、水平、当前词书、每日目标、引导状态、创建时间）；账号已有画像则保留云端设置。
   2. `user_words`：按 `(user_id, word_id)` 合并，保留最早首次学习时间与完整复习状态。
   3. `user_scenarios`：按 `(user_id, scene_id, unit_id)` 合并，完成步骤取并集，完成状态优先于学习中。
   4. `review_logs`：逐条追加，每条使用新 UUID 并保留原复习时间与本地日期。
   5. `simulation_attempts`：逐条导入；已完成记录保留完成日期与成绩；进行中草稿默认不导入（避免跨设备续做歧义），或由用户确认后作为历史草稿保留。
   6. `study_sessions` + `study_time_days`：会话使用 UUID 映射；每日统计中的 `effectiveSeconds` 作为历史时长按日期写入 `study_time_days(source = 'guest_import')`，确保跨零点历史不丢。
   7. `daily_stats` 对账：见 7.3。
3. **拉取与校验**：导入完成后拉取云端最新数据，核对记录数量和统计总数；校验通过后在本机标记迁移完成，并把本地缓存切换到该账号命名空间。
4. **保留游客副本**：迁移完成前不删除游客数据；完成后本地游客空间仍保留备份，直到用户主动清理或确认不再需要。
5. **失败重试**：任意一步失败，游客原始数据保持不变；已成功的 `op_id` 在云端幂等表中被跳过，重试不会重复写入或重复计数。

### 7.3 合并时的每日统计对账规则

| 统计字段 | 账号无云端数据（全新账号） | 账号已有云端数据（合并） |
| --- | --- | --- |
| `effectiveSeconds` | 按本地 `dailyStats.effectiveSeconds` 原样写入历史 | 云端原值 + 本地历史增量（两段独立学习历史相加；通过游客批次 `op_id` 防重） |
| `wordsReviewed` | 与本地一致（也可由复习日志加总校验） | 由合并后的 `review_logs` 按 `reviewed_date` 计数，避免重复 |
| `wordsLearned` | 与本地一致 | 按合并后的 `user_words.first_learned_date` 重新计数，同一单词只计一次 |
| `unitsCompleted` | 与本地一致 | 按合并后的 `user_scenarios.completed_date` 重新计数 |
| `scenesCompleted` | 与本地一致 | 按合并后的单元完成日期推导每个场景的完成日，再计数 |
| `simulationCorrect` / `simulationTotal` | 与本地一致 | 云端原值 + 本地游客历史快照（单元步骤 5 的历史重练没有完整原始行，保留快照累加），由批次幂等防重 |

> 说明：该对账由服务端 `import_guest_data` 统一执行，客户端不直接改 `daily_stats`，保证合并后 My Learning 口径与本地一致。

### 7.4 账号切换与数据隔离

- 未来本地 IndexedDB 会为登录账号建立独立的缓存命名空间（按 `user_id` 区分），游客数据仍留在 `local` 命名空间。
- 同一浏览器切换账号时，各账号缓存互不混用；退出登录不会把账号数据留在游客空间。
- 注销账号会清理云端 `learning` 数据，但本机游客历史不会受影响（若有需要可由用户自行清除）。

---

## 8. 云端数据与本地缓存的同步机制

### 8.1 总体结构

```text
页面 / hooks / services（保持不变）
            │
            ▼
   getDataAccess().user
            │
            ▼
 SyncedUserProvider（未来实现 UserDataRepository）
     ├── 本地 IndexedDB 缓存（即时读写、离线可用）
     └── 同步引擎
            ├── 待上传队列 outbox（本地事务写入）
            └── Supabase（Auth + RLS + RPC + 增量变更）
```

- 游客模式：只走 `localUserProvider`，完全离线，不初始化同步引擎。
- 登录模式：业务层仍调用同一套 `UserDataRepository` 方法；`SyncedUserProvider` 先写本地缓存并立刻返回结果，同时在同一个本地事务里写入待上传操作；同步引擎在后台把操作推送到 Supabase，再拉取其它设备的变更。
- 内容数据：云端第一阶段继续使用内置静态内容提供者；未来如需远程内容，只需替换 `content` provider 并沿用相同 ID 与结构。

### 8.2 本地缓存未来需要新增的同步辅助表

（这些是**未来接入同步时**通过 Dexie 版本升级新增的表，当前版本不创建、不改动现有本地功能。）

| 本地表 | 作用 |
| --- | --- |
| `sync_outbox` | 待上传操作队列：`op_id`、实体类型、操作类型、负载、创建时间、重试次数、关联本地记录 id |
| `sync_id_map` | 本地自增 id ↔ 云端 UUID 的映射（学习会话、复习日志、模拟记录） |
| `sync_state` | 当前账号同步状态：`owner_id`、`last_pulled_version`、`last_synced_at`、最后错误信息 |
| `local_owner_meta` | 当前缓存归属（`local` 或账号 UUID）、内容版本等 |

### 8.3 写入与推送流程（Outbox）

1. 用户操作 → service 调用 `UserDataRepository` 方法。
2. 本地事务同时写入业务表、本地 `dailyStats` 和 `sync_outbox`（每条操作生成 UUID `op_id`，内容与本地仓储事务语义一致，如首次学习单词才计 `wordsLearned`）。
3. 页面立即从本地缓存刷新（继续用 Dexie `useLiveQuery`），无需等待网络。
4. 同步引擎按顺序推送 `sync_outbox`：
   - 调用对应 RPC，带上 `op_id` 与业务负载。
   - 服务端幂等执行并返回最新实体、`server_version` 等。
   - 成功后从 outbox 移除并写回云端返回结果；失败则保留队列、指数退避重试，并在界面显示“离线待同步 / 同步失败，可重试”。
5. 推送顺序按本地产生顺序；同一实体的多次修改可以合并为一次推送以减少请求，但事实型追加数据（复习日志、学习时长增量）不合并、不丢失。

### 8.4 拉取与增量游标

- 每张可同步表都有 `server_version`（服务端单调递增）；客户端 `sync_state.last_pulled_version` 保存上次已拉取的最大版本。
- 拉取流程：按表查询 `server_version > last_pulled_version` 的行（包含 `deleted_at` 非空的墓碑行），按版本顺序应用到本地缓存；全部应用后更新游标。
- 拉取内容：
  - 其它设备新增/修改的记录；
  - 删除墓碑（应用到本地对应记录后删除本地缓存）；
  - `daily_stats` 的最新值（客户端只读，覆盖本地缓存中的每日统计）；
  - `profiles` 最新设置。
- 首次在新设备登录或本地缓存为空时执行**全量拉取**；如果游标过期（墓碑已清理或服务端版本跳跃）也自动降级为全量拉取。
- 同步触发时机：应用启动/登录成功后、每次本地写入后的短延迟（防抖）、窗口重新可见、网络恢复、手动“立即同步”。实时推送订阅（Supabase Realtime）作为后续增强，不是第一版云端同步的必需项。

### 8.5 冲突合并规则

服务端 RPC 是合并的权威执行点，规则按“事实追加、进度不回退、设置最后修改生效”设计：

| 数据 | 冲突规则 |
| --- | --- |
| `profiles` | 以业务 `updated_at` 较新的修改为准；同一时间并列时以服务端收到的最后一次为准 |
| `user_words` | 同一 `(user_id, word_id)` 只有一条：`is_favorite` 取最近一次收藏/取消操作（`favorited_at` / 业务更新时间）；复习状态（`phase`、`next_review_at`、`interval_days`、`ease_factor`、`consecutive_correct`）取 `last_reviewed_at` / `last_studied_at` 较新的记录；累计计数 `correct_count`、`wrong_count`、`lapses` 取较大值；`first_learned_at` 取最早时间；`first_learned_date` 跟随最早学习日期 |
| `user_scenarios` | 同单元记录合并：`completed_steps` 取并集，`current_step` 取较大值，`status = completed` 优先，`best_simulation_score` 取最大值，`last_simulation_score` 取较新记录，`attempts` 取较大值，`completed_at` / `completed_date` 取最早完成；`simulation_answers` 取较新记录 |
| `study_sessions` | 会话创建后以 `id` 唯一；有效时长不覆盖，通过 `study_time_days` 追加增量（`op_id` 幂等）；`ended_at` 取较晚时间；删除以墓碑为准 |
| `study_time_days` | 只追加，`op_id` 唯一；重复推送自动忽略 |
| `review_logs` | 只追加，客户端生成 UUID 主键；重复推送自动忽略，不做合并 |
| `simulation_attempts` | 每次练习独立 UUID；草稿由该草稿所属操作更新，同一单元多端同时存在草稿时取 `updated_at` 较新的作为“当前草稿”；完成记录以首次完成为准，完成统计只计一次；删除以墓碑为准 |
| 删除（墓碑） | `deleted_at` 晚于最后修改则删除生效并同步到其它设备；本地删除口径保持“删除记录本身、不回滚历史 `daily_stats`”，云端同样不回滚历史统计 |
| `daily_stats` | 由服务端 RPC 原子增量维护，不做整行覆盖；`op_id` 幂等防重 |

> 墓碑保留策略：服务端保留足够长的墓碑窗口（例如 90 天）供离线设备拉取；超过窗口未同步的客户端执行全量拉取重建本地缓存。

### 8.6 失败与异常处理

- **离线**：本地照常学习，操作留在 outbox，恢复网络后自动续传。
- **部分失败**：重试失败的幂等操作；不阻塞后续独立操作，但同一实体操作保持顺序。
- **拉取失败**：保留本地数据与游标，显示可重试状态，不清空缓存。
- **本地数据异常**：同步前先做本地数据校验；异常记录跳过并记录日志，不覆盖云端有效数据，同时在界面提示（对应现有本地错误提示机制）。
- **时钟偏差**：`server_version` 决定同步顺序，业务时间只用于业务合并；不因设备时间不准导致漏同步。

---

## 9. 与当前本地存储的数据结构兼容性

### 9.1 兼容措施

| 项目 | 当前本地（IndexedDB v3） | 未来云端（`learning`） | 兼容处理 |
| --- | --- | --- | --- |
| 用户身份 | `profile.id = 'local'` | `user_id = auth.uid()` | 适配器层映射；游客迁移时转为账号 UUID |
| 用户单词 | `wordProgress.wordId` 主键 | `(user_id, word_id)` 主键 | 单词 ID 与字段名语义一致，直接映射 |
| 用户场景 | `unitProgress.id = ${sceneId}:${unitId}` | `(user_id, scene_id, unit_id)` 主键 | 适配器可继续计算 `${sceneId}:${unitId}`，云端不存重复场景表 |
| 学习会话 | `studySessions.id` 本地自增数字 | `id uuid` | 同步层 `sync_id_map` 保存本地数字 id ↔ 云端 UUID 的映射 |
| 复习日志 | `reviewLogs.id` 自增数字 | `id uuid` | 同上，追加数据可先生成 UUID 再插入本地映射 |
| 模拟记录 | `simulationAttempts.id` 自增数字 | `id uuid` | 同上 |
| 每日统计 | `dailyStats.date`（本地 `YYYY-MM-DD`） | `(user_id, date date)` | 日期字符串直接传入；服务端不做时区换算，沿用产生记录的本地日期 |
| 枚举与状态 | `learning`/`familiar`/`mastered`、`in_progress`/`completed`、`forgot`/`hard`/`good`/`easy` 等 | 同名 `check` 约束 | 完全一致，不做重命名 |
| 内容引用 | `wordId` / `sceneId` / `unitId` 文本 | 同名字段 + 固定 `content_version` | ID 稳定不变；内容升级不改变已有 ID |
| 结构化字段 | `completedSteps`、`simulationAnswers`、`answers`、`involvedWordIds` | `jsonb` / `text[]` | 结构保持现有 TypeScript 类型形状 |
| My Learning 汇总 | `src/services/my-learning.ts` 实时计算 | 不建表 | 云端同步下来的原始记录继续由同一套前端规则汇总 |

### 9.2 当前需要保持不变的内容

- 现有 12 个实体的含义与主键规则不变。
- `UserScenarios` 继续沿用单元级记录，不新增场景进度主表。
- `StudySessions` 跨零点按本地日期归属，`daily_stats` 保留相同字段。
- 删除学习记录不回滚历史每日统计。
- 当前版本不新增 Dexie 表、不改 Dexie 版本；同步辅助表和 UUID 映射属于未来接入云端时的独立升级。

---

## 10. 分阶段实施路线（未来执行，不在本轮）

| 阶段 | 内容 | 验收重点 |
| --- | --- | --- |
| 云端阶段 1 | 创建 Supabase 项目；建立 `content` / `learning` schema、RLS、RPC 与测试数据；实现邮箱密码登录 | 两个账号互相隔离、匿名无用户数据权限、内容只读 |
| 云端阶段 2 | 实现 `SupabaseContentProvider` 与 `SupabaseUserProvider`（先在线读写），在 `getDataAccess()` 按登录态切换 | 页面无需改动即可在云端账号下学习；学习统计与本地一致 |
| 云端阶段 3 | 加入本地账号缓存、outbox 同步引擎、增量拉取与冲突合并 | 离线可用、重试不重复计数、多设备最终一致、断网恢复 |
| 云端阶段 4 | 游客数据迁移与备份、账号切换隔离、同步状态 UI | 迁移幂等可重试、游客数据不丢、不串号 |
| 后续增强 | 远程内容更新、Realtime 实时同步、微信 OAuth 登录 | 不破坏现有 ID 与学习记录 |

### 未来实现完成前必须补齐的验证

- 内容结构与 ID 校验：把现有 `validate-content.ts` 规则用于云端内容发布。
- 数据库约束、RLS 双账号测试、RPC 幂等测试（重复提交同一个 `op_id` 只生效一次）。
- 游客迁移失败回滚与断点重试测试。
- 多设备离线冲突测试（单词进度不回退、学习时长不丢失、删除墓碑同步、每日统计不重复）。
- 本地游客模式回归测试：未登录不触发网络请求、不要求登录即可完成全部现有学习功能。

---

## 附录：本文档与现有代码的对应入口

| 现有文件 | 作用 | 未来变化 |
| --- | --- | --- |
| `src/data/index.ts` | `getDataAccess()` 唯一数据入口 | 在此按登录状态装配本地/云端与同步 provider |
| `src/data/contracts/content-repository.ts` | 公共内容只读接口 | 保持不变，云端 provider 实现同一接口 |
| `src/data/contracts/user-data-repository.ts` | 用户数据读写接口 | 保持不变，同步 provider 实现同一接口 |
| `src/data/providers/local-content-provider.ts` | 当前只读静态内容实现 | 继续作为离线/默认内容源 |
| `src/data/providers/local-user-provider.ts` | 当前 IndexedDB 用户数据实现 | 继续作为本地缓存底层 |
| `src/types/content.ts` | 9 个公共内容实体类型 | 云端表按此结构映射 |
| `src/types/progress.ts` | 用户进度、会话、统计、日志、模拟类型 | 云端表按此结构映射 |
| `src/services/my-learning.ts` | My Learning 五项指标汇总规则 | 不建表，云端和本地使用同一套汇总规则 |
| `scripts/validate-content.ts` | 内容校验入口 | 作为云端内容发布前校验 |

> 再次说明：以上均为规划内容，当前仓库未安装 Supabase、未包含云端密钥、未向任何云端发送请求；现有本地游客功能保持原样。
