# 《无意识剧场》ED 设计文档

## 1. 文档信息

| 项目 | 内容 |
|---|---|
| 产品名称 | 无意识剧场 |
| 产品定位 | AI 梦境复原社区 |
| 文档类型 | ED / Experience Design Document |
| 原型文件 | `prototype.html` / `prototype.css` / `prototype.js` |
| 视觉资源 | `logo.png`、`background.png` |
| 当前版本 | 高保真可交互原型 |

---

## 2. 体验目标

无意识剧场的核心体验不是“解梦”，而是帮助用户把醒来后即将消散的梦境碎片，通过 AI 追问复原为可阅读、可保存、可发布的梦境文本。

设计目标：

1. 降低记录门槛：用户只需要输入关键词或片段。
2. 建立梦境感：界面需要柔和、漂浮、半透明，但不影响可读性。
3. 明确流程：梦境复原必须是分步推进，而不是所有内容同时铺开。
4. 形成社区感：用户可以浏览他人的梦境、点赞、收藏、评论和加入梦单。
5. 保留私密感：梦境默认属于个人账号，用户可选择私密保存或发布。

---

## 3. 信息架构

当前原型包含 5 类核心界面：

| 页面 | 说明 |
|---|---|
| 登录 / 注册页 | 用户进入产品前的账号入口 |
| 梦境馆 | 浏览公开梦境、筛选推荐 / 最新 / 热门 |
| AI 梦境复原 | 分步完成梦境输入、AI 追问、生成预览 |
| 梦境详情 | 阅读完整梦境并进行点赞、收藏、加入梦单 |
| 我的档案 | 查看个人梦境记录、发布状态和统计 |

---

## 4. 核心流程

### 4.1 登录注册流程

```text
进入网站
↓
展示登录 / 注册页
↓
用户选择：
  - 登录并进入
  - 创建账号
  - 访客体验
↓
进入梦境馆首页
```

原型说明：

- 当前使用浏览器 `localStorage` 模拟登录态。
- 真实产品中应使用后端用户系统和数据库存储。

### 4.2 梦境复原流程

```text
点击「开始复原」
↓
步骤 1：输入梦境碎片
↓
点击「生成追问」
↓
步骤 2：AI 追问，用户继续补充细节
↓
点击「确认补充，生成预览」
↓
步骤 3：展示生成预览
↓
用户选择：
  - 继续补充
  - 保存私密
  - 发布到梦境馆
```

设计要求：

- 三个步骤不能同时平铺展示。
- 当前步骤通过进度条高亮。
- 每一步都应有明确主按钮。
- 第三步允许返回第二步继续补充。

### 4.3 梦境馆浏览流程

首页首屏只展示 3 张精选梦境卡片，更多梦境通过横向滚动浏览。

设计原因：

- 梦境卡片文字较长，强行展示 4 张会压缩阅读宽度。
- 3 张更适合桌面首屏浏览和视觉节奏。
- 第 4 张及更多内容保留在横向滚动中，兼顾扩展性。

---

## 5. 页面设计说明

### 5.1 登录 / 注册页

视觉目标：

- 使用 `background.png` 作为沉浸式梦境背景。
- 保留云层、鲸、天空城等梦境意象。
- 登录表单采用半透明白色玻璃卡片，保证可读性。

动态元素：

- 少量彩色蝴蝶漂浮。
- 光点轻微移动。
- 透明泡泡漂浮。

限制原则：

- 背景图本身信息量较高，动态元素不宜过多。
- 动效服务氛围，不抢登录表单注意力。

### 5.2 梦境馆

主要模块：

- 顶部搜索
- 推荐 / 最新 / 热门筛选
- 精选梦境横向卡片流
- 热门标签
- 精选梦单

卡片内容：

- 梦境分类
- 发布时间
- 标题
- 摘要
- 标签
- 阅读、点赞、评论数据

### 5.3 AI 梦境复原

采用分步工作台，而不是三列布局。

步骤 1：梦境碎片

- 大文本输入框
- 生成风格选择
- 主按钮：生成追问

步骤 2：AI 追问

- AI 问题气泡
- 用户回答气泡
- 输入框继续补充
- 主按钮：确认补充，生成预览
- 次按钮：上一步

步骤 3：生成预览

- 生成标题
- 梦境正文摘要
- 标签
- 操作按钮：继续补充、保存私密、发布到梦境馆

### 5.4 梦境详情

重点是长文本阅读体验。

页面包含：

- 梦境标题
- 作者与分类信息
- 点赞、收藏、加入梦单
- 正文
- 评论
- AI 整理说明
- 标签
- 相似梦境

### 5.5 我的档案

用于表达用户数据归属。

包含：

- 本月记录数
- 已发布数
- 私密保存数
- 最近梦境列表

---

## 6. 视觉规范

### 6.1 色彩

主色来自用户提供的配色：

| 颜色 | 色值 | 用途 |
|---|---|---|
| Dusk Lavender | `#C8A8E6` | 梦境氛围、渐变、强调 |
| Pearl White | `#F2EDEB` | 页面底色、玻璃卡片 |
| Turquoise | `#7BDED0` | 按钮渐变、标签、泡泡 |
| Deep Ink | `#2F2942` | 主文字 |
| Night | `#1D1830` | 当前选中态、主强调按钮文字底 |

### 6.2 字体

字体栈：

```css
"Segoe UI Rounded", "Nunito", "MiSans Rounded", "HarmonyOS Sans SC", "PingFang SC", "Microsoft YaHei UI", system-ui, sans-serif
```

设计意图：

- 整体偏圆润。
- 降低工具界面的冰冷感。
- 与梦境主题的柔和气质一致。

### 6.3 组件风格

| 组件 | 规范 |
|---|---|
| 卡片 | 8px 圆角，半透明白底，轻阴影 |
| 主按钮 | 松石色到暮紫渐变 |
| 次按钮 | 半透明白底，细边框 |
| 标签 | 松石色浅底，深绿色文字 |
| 输入框 | 白底、细边框、聚焦时淡紫外发光 |
| 进度条 | 当前步骤深色高亮 |

---

## 7. 动效规范

### 7.1 页面动效

- 页面切换使用轻微上浮淡入。
- 步骤切换使用横向轻移入场。

### 7.2 按钮动效

- Hover：轻微上移和阴影增强。
- Active：轻微缩放。
- Click：水波纹反馈。

### 7.3 氛围动效

- 登录页蝴蝶缓慢漂浮。
- 光点轻微漂移。
- 首页泡泡缓慢上下浮动。

动效原则：

- 不影响阅读。
- 不干扰主按钮。
- 不制造过强的游戏感。

---

## 8. 数据存储设计

真实产品中，每个用户的数据应存储在后端数据库，并通过 `user_id` 关联。

核心表：

| 表 | 说明 |
|---|---|
| User | 用户账号、昵称、头像、状态 |
| Dream | 梦境正文、标题、摘要、分类、标签、公开状态 |
| DreamDialogue | AI 追问和用户回答记录 |
| DreamList | 用户创建的梦单 |
| DreamListItem | 梦单中的梦境 |
| Comment | 评论与回复 |
| Like | 点赞记录 |
| Favorite | 收藏记录 |
| Notification | 通知 |

原型说明：

- 当前原型仅使用 `localStorage` 保存模拟登录态。
- 原型不进行真实账号注册、不上传数据、不保存完整梦境数据库。

---

## 9. 交互状态

| 操作 | 反馈 |
|---|---|
| 登录 / 注册 | 进入梦境馆并显示当前用户 |
| 访客体验 | 进入梦境馆，用户名显示为访客 |
| 退出 | 返回登录页 |
| 开始复原 | 进入 AI 梦境复原步骤 1 |
| 生成追问 | 进入步骤 2 |
| 确认补充 | 进入步骤 3 |
| 继续补充 | 返回步骤 2 |
| 保存私密 | 跳转我的档案并提示保存成功 |
| 发布到梦境馆 | 跳转梦境馆并提示发布成功 |
| 点赞 / 收藏 | 按钮状态切换 |
| 标签 / 筛选 | Toast 提示当前筛选 |

---

## 10. 当前原型验收点

1. 默认进入登录 / 注册页。
2. 登录、注册、访客体验均可进入主界面。
3. 退出后返回登录 / 注册页。
4. 梦境馆首屏展示 3 张卡片，第 4 张通过横向滚动查看。
5. AI 复原页为分步流程，不同时展示三步内容。
6. 复原页有返回梦境馆按钮。
7. 按钮有 hover、active、水波纹和 toast 反馈。
8. Logo 使用 `logo.png`。
9. 登录背景使用 `background.png`。
10. 页面在桌面和移动端均具备响应式布局。

---

## 11. 技术路线总览

### 11.1 推荐技术栈

| 层级 | 推荐方案 | 说明 |
|---|---|---|
| 前端框架 | Next.js / React | 适合内容社区、SSR/SEO、后续移动端适配 |
| 样式方案 | Tailwind CSS + CSS Modules | 快速构建响应式 UI，同时保留局部复杂动效 |
| 状态管理 | Zustand / React Context | 管理登录态、复原步骤、弹窗、Toast |
| 请求层 | TanStack Query | 管理接口缓存、分页、加载态、错误态 |
| 后端框架 | NestJS / Node.js | 结构清晰，适合 API、鉴权、AI 服务编排 |
| 数据库 | SQLite MVP / PostgreSQL 后续 | MVP 先用 SQLite 降低部署复杂度，后续迁移 PostgreSQL |
| ORM | 原生 SQL MVP / Prisma 后续 | MVP 用 Node SQLite 快速落地，生产阶段再引入 Prisma |
| 缓存 | Redis | 登录会话、热门榜单、限流、AI 任务状态 |
| 文件存储 | S3 / OSS / R2 | 存储头像、未来梦境插画、导出图片 |
| AI 服务 | OpenAI API / 可替换 LLM Provider | 多轮追问、梦境正文生成、标题摘要标签生成 |
| 部署 | Vercel + Railway / Render / 云服务器 | MVP 阶段优先低运维成本 |

### 11.2 MVP 技术路线

第一阶段优先跑通：

1. 账号注册、登录、退出。
2. 梦境碎片输入。
3. AI 追问。
4. AI 生成梦境正文、标题、摘要、标签。
5. 私密保存。
6. 发布到梦境馆。
7. 梦境馆浏览。
8. 梦境详情阅读。
9. 点赞、收藏、评论。
10. 我的梦境档案。

第二阶段增强：

1. 相似梦境推荐。
2. 梦单。
3. 通知中心。
4. 内容审核后台。
5. 热门榜单和运营专题。

---

## 12. 前端设计

### 12.1 前端页面路由

建议使用文件路由或 App Router。

| 路由 | 页面 | 登录要求 | 说明 |
|---|---|---|---|
| `/` | 登录 / 注册 / 访客入口 | 否 | 未登录默认入口 |
| `/dreams` | 梦境馆 | 否 | 浏览公开梦境 |
| `/restore` | AI 梦境复原 | 是 | 三步式梦境复原 |
| `/dreams/:id` | 梦境详情 | 否 | 阅读公开梦境 |
| `/archive` | 我的档案 | 是 | 查看个人梦境 |
| `/profile/:id` | 用户主页 | 否 | 用户公开内容 |
| `/lists` | 梦单广场 | 否 | 后续版本 |
| `/settings` | 设置 | 是 | 账号、隐私、通知 |
| `/admin` | 管理后台 | 管理员 | 内容审核、用户管理 |

### 12.2 前端目录结构建议

```text
src/
├── app/
│   ├── page.tsx
│   ├── dreams/
│   ├── restore/
│   ├── archive/
│   └── settings/
├── components/
│   ├── layout/
│   ├── auth/
│   ├── dream/
│   ├── restore/
│   ├── common/
│   └── motion/
├── hooks/
├── stores/
├── services/
├── types/
├── utils/
└── styles/
```

### 12.3 核心组件

| 组件 | 说明 |
|---|---|
| `AppShell` | 登录后主框架，包含侧边栏、顶部栏、移动端底部导航 |
| `AuthPanel` | 登录 / 注册切换表单 |
| `DreamCard` | 梦境馆卡片 |
| `DreamCarousel` | 梦境馆横向滚动卡片流，桌面首屏 3 张 |
| `RestoreStepper` | 梦境复原进度条 |
| `DreamFragmentStep` | 步骤 1：梦境碎片输入 |
| `AIDialogueStep` | 步骤 2：AI 追问与用户补充 |
| `PreviewStep` | 步骤 3：生成预览 |
| `DreamReader` | 梦境详情正文阅读 |
| `InteractionBar` | 点赞、收藏、加入梦单 |
| `Toast` | 全局反馈 |
| `ResponsiveNav` | PC 侧边栏 / 移动端底栏 |

### 12.4 前端状态设计

| 状态 | 存储位置 | 说明 |
|---|---|---|
| 当前用户 | 全局 store + Cookie/session | 登录态、昵称、头像 |
| 复原步骤 | 页面局部 state | `fragment` / `dialogue` / `preview` |
| 梦境草稿 | 页面局部 state + 自动保存 | 防止中途退出丢失 |
| Toast | 全局 store | 统一反馈 |
| 梦境馆筛选 | URL Query + 页面 state | `tab=recommend/latest/hot` |
| 分页游标 | TanStack Query | 卡片列表滚动加载 |
| 点赞收藏状态 | 服务端返回 + optimistic update | 提升交互响应 |

### 12.5 AI 复原前端状态机

```text
fragment_input
  ↓ generate_questions
ai_dialogue
  ↓ confirm_dialogue
preview
  ↓ save_private / publish
done
```

状态字段：

| 字段 | 类型 | 说明 |
|---|---|---|
| `step` | string | 当前步骤 |
| `rawInput` | string | 用户原始梦境碎片 |
| `style` | string | 忠实还原 / 文学增强 / 意识流 / 恐怖短篇 |
| `dialogues` | array | AI 追问和用户回答 |
| `preview` | object | 生成结果 |
| `isGenerating` | boolean | AI 请求中 |
| `error` | string | 错误信息 |

### 12.6 PC 适配设计

PC 端布局原则：

1. 左侧固定导航，宽度 280px。
2. 主内容最大宽度根据页面类型限制。
3. 梦境馆卡片首屏 3 张，更多横向滚动。
4. 复原页工作台最大宽度 1320px。
5. 阅读页正文宽度 680px - 760px，避免过长行宽。
6. 顶部搜索栏固定在主内容顶部，滚动时保持可见。

PC 断点：

| 断点 | 布局 |
|---|---|
| `>= 1280px` | 完整桌面布局 |
| `1024px - 1279px` | 侧边栏保留，内容区压缩 |
| `768px - 1023px` | 隐藏侧边栏，使用底部导航 |

### 12.7 移动端适配设计

移动端布局原则：

1. 使用底部 Tab：梦境馆 / 复原 / 详情 / 我的。
2. 隐藏 PC 侧边栏。
3. 梦境卡片单列纵向展示，不使用三列。
4. 复原流程仍保持三步，但每步独占屏幕。
5. 按钮高度不低于 42px，便于点击。
6. 登录表单置于背景图上方，背景降低对比度。

移动断点：

| 断点 | 布局 |
|---|---|
| `<= 767px` | 手机布局 |
| `<= 390px` | 小屏手机，需要减少标题字号和卡片内边距 |

### 12.8 前端错误与空状态

| 场景 | 展示 |
|---|---|
| 梦境馆无内容 | 展示空状态文案和“记录一个梦”按钮 |
| AI 生成失败 | 展示错误提示和“重新生成” |
| 网络错误 | Toast + 局部重试按钮 |
| 未登录访问复原页 | 跳转登录页或弹出登录弹窗 |
| 评论为空 | 展示“还没有评论” |

---

## 13. 后端设计

### 13.1 后端模块划分

| 模块 | 职责 |
|---|---|
| AuthModule | 注册、登录、退出、Token 刷新 |
| UserModule | 用户资料、头像、主页 |
| DreamModule | 梦境 CRUD、发布、私密保存 |
| RestoreModule | AI 追问、AI 生成、草稿保存 |
| DialogueModule | 梦境复原对话记录 |
| CommentModule | 评论、回复、评论点赞 |
| InteractionModule | 点赞、收藏 |
| DreamListModule | 梦单创建、收录、管理 |
| SearchModule | 搜索标题、正文、标签 |
| RecommendationModule | 推荐、热门、相似梦境 |
| NotificationModule | 通知生成和读取 |
| ModerationModule | 内容审核、举报 |
| AdminModule | 管理后台 |

### 13.2 后端分层

```text
Controller
↓
Service
↓
Repository / Prisma
↓
PostgreSQL / Redis / Object Storage
```

说明：

- Controller 负责接口参数校验和权限校验。
- Service 负责业务逻辑。
- Repository / Prisma 负责数据库读写。
- AI 调用应封装为独立 Provider，便于切换模型。

### 13.3 鉴权设计

推荐使用：

- Access Token：短期有效，用于接口调用。
- Refresh Token：长期有效，用于刷新登录态。
- 密码使用 `bcrypt` 或 `argon2` 哈希。
- Cookie 使用 `HttpOnly`、`Secure`、`SameSite=Lax`。

权限级别：

| 角色 | 权限 |
|---|---|
| Guest | 浏览公开梦境 |
| User | 记录、保存、发布、评论、点赞、收藏 |
| Moderator | 审核内容、处理举报 |
| Admin | 用户管理、后台配置 |

### 13.4 AI 服务设计

AI 复原分两类请求：

| 请求 | 说明 |
|---|---|
| 生成追问 | 根据用户碎片生成 2-4 个追问 |
| 生成梦境 | 根据碎片 + 回答生成标题、正文、摘要、标签、分类 |

AI 生成结果必须结构化：

```json
{
  "title": "负三层没有出口",
  "content": "完整梦境正文",
  "summary": "一句话摘要",
  "tags": ["电梯", "医院", "红灯"],
  "main_category": "追逐梦",
  "emotions": ["紧张", "迷失"],
  "safety_notes": []
}
```

安全策略：

1. 用户输入先进行敏感内容检测。
2. AI 输出进行二次审核。
3. 涉及隐私信息时提示用户脱敏。
4. 涉及自伤、极端暴力等内容时限制公开发布。

### 13.5 推荐与排序

梦境馆排序：

```text
hot_score = like_count * 1
          + comment_count * 2
          + favorite_count * 3
          + view_count * 0.1
          - time_decay
```

推荐信号：

- 用户浏览过的标签。
- 用户点赞 / 收藏过的分类。
- 当前梦境语义相似度。
- 内容质量分。
- 审核安全等级。

---

## 14. 接口设计

### 14.1 接口规范

基础路径：

```text
/api/v1
```

统一响应：

```json
{
  "code": 0,
  "message": "ok",
  "data": {}
}
```

分页响应：

```json
{
  "items": [],
  "next_cursor": "cursor_string",
  "has_more": true
}
```

错误码建议：

| code | 说明 |
|---|---|
| `0` | 成功 |
| `40001` | 参数错误 |
| `40101` | 未登录 |
| `40301` | 无权限 |
| `40401` | 资源不存在 |
| `40901` | 重复操作 |
| `42901` | 请求过于频繁 |
| `50001` | 服务异常 |
| `60001` | AI 生成失败 |

### 14.2 Auth 接口

| 方法 | 路径 | 说明 | 登录 |
|---|---|---|---|
| POST | `/auth/register` | 注册 | 否 |
| POST | `/auth/login` | 登录 | 否 |
| POST | `/auth/logout` | 退出 | 是 |
| POST | `/auth/refresh` | 刷新 Token | 否 |
| GET | `/auth/me` | 当前用户 | 是 |

注册请求：

```json
{
  "nickname": "半醒的记录员",
  "account": "dreamer@example.com",
  "password": "******"
}
```

登录响应：

```json
{
  "user": {
    "id": "usr_001",
    "nickname": "半醒的记录员",
    "avatar_url": ""
  },
  "access_token": "token"
}
```

### 14.3 Dream Restore 接口

| 方法 | 路径 | 说明 | 登录 |
|---|---|---|---|
| POST | `/restore/questions` | 根据碎片生成 AI 追问 | 是 |
| POST | `/restore/preview` | 生成梦境预览 | 是 |
| POST | `/restore/save` | 保存为私密梦境 | 是 |
| POST | `/restore/publish` | 发布到梦境馆 | 是 |

生成追问请求：

```json
{
  "raw_input": "电梯、负数楼层、医院、红色灯、找不到出口",
  "style": "faithful"
}
```

生成追问响应：

```json
{
  "dream_id": "drm_draft_001",
  "questions": [
    "这个梦最开始发生在哪里？",
    "梦里有没有出现你认识的人？",
    "你当时最强烈的感受是什么？"
  ]
}
```

生成预览请求：

```json
{
  "dream_id": "drm_draft_001",
  "dialogues": [
    {
      "role": "assistant",
      "content": "这个梦最开始发生在哪里？"
    },
    {
      "role": "user",
      "content": "像医院，又像商场地下层。"
    }
  ]
}
```

生成预览响应：

```json
{
  "title": "负三层没有出口",
  "summary": "我被困在像医院又像商场的地下楼层里。",
  "content": "完整正文",
  "tags": ["电梯", "医院", "红灯"],
  "main_category": "追逐梦",
  "visibility": "private"
}
```

### 14.4 Dream 接口

| 方法 | 路径 | 说明 | 登录 |
|---|---|---|---|
| GET | `/dreams` | 梦境馆列表 | 否 |
| GET | `/dreams/:id` | 梦境详情 | 否 |
| PATCH | `/dreams/:id` | 编辑梦境 | 是 |
| DELETE | `/dreams/:id` | 删除梦境 | 是 |
| POST | `/dreams/:id/publish` | 发布梦境 | 是 |
| POST | `/dreams/:id/private` | 设为私密 | 是 |

列表查询参数：

| 参数 | 类型 | 说明 |
|---|---|---|
| `tab` | string | recommend / latest / hot |
| `category` | string | 分类 |
| `tag` | string | 标签 |
| `cursor` | string | 分页游标 |
| `limit` | number | 每页数量 |

### 14.5 Interaction 接口

| 方法 | 路径 | 说明 | 登录 |
|---|---|---|---|
| POST | `/dreams/:id/like` | 点赞 | 是 |
| DELETE | `/dreams/:id/like` | 取消点赞 | 是 |
| POST | `/dreams/:id/favorite` | 收藏 | 是 |
| DELETE | `/dreams/:id/favorite` | 取消收藏 | 是 |
| POST | `/dreams/:id/view` | 记录浏览 | 否 |

### 14.6 Comment 接口

| 方法 | 路径 | 说明 | 登录 |
|---|---|---|---|
| GET | `/dreams/:id/comments` | 评论列表 | 否 |
| POST | `/dreams/:id/comments` | 发布评论 | 是 |
| DELETE | `/comments/:id` | 删除评论 | 是 |
| POST | `/comments/:id/like` | 点赞评论 | 是 |

### 14.7 Archive 接口

| 方法 | 路径 | 说明 | 登录 |
|---|---|---|---|
| GET | `/me/dreams` | 我的梦境列表 | 是 |
| GET | `/me/stats` | 我的统计 | 是 |
| GET | `/me/favorites` | 我的收藏 | 是 |
| GET | `/me/dream-lists` | 我的梦单 | 是 |

### 14.8 Search 接口

| 方法 | 路径 | 说明 | 登录 |
|---|---|---|---|
| GET | `/search` | 综合搜索 | 否 |
| GET | `/tags/hot` | 热门标签 | 否 |
| GET | `/categories` | 分类列表 | 否 |

---

## 15. 数据库表设计

MVP 阶段使用 SQLite，字段类型按 SQLite 兼容方式实现；文档中的 `uuid` 可在 SQLite 中使用 `TEXT` 存储，`jsonb` 可使用 `TEXT` 存储 JSON 字符串。后续迁移 PostgreSQL 时，再替换为原生 `uuid`、`jsonb` 和更完善的索引策略。

### 15.1 users

| 字段 | 类型 | 说明 |
|---|---|---|
| id | uuid | 主键 |
| account | varchar(128) | 邮箱或手机号，唯一 |
| password_hash | varchar(255) | 密码哈希 |
| nickname | varchar(64) | 昵称 |
| avatar_url | text | 头像 |
| bio | text | 简介 |
| role | varchar(32) | user / moderator / admin |
| status | varchar(32) | normal / muted / banned |
| created_at | timestamp | 创建时间 |
| updated_at | timestamp | 更新时间 |

索引：

```sql
unique index users_account_unique(account)
index users_status_idx(status)
```

### 15.2 dreams

| 字段 | 类型 | 说明 |
|---|---|---|
| id | uuid | 主键 |
| user_id | uuid | 作者 |
| title | varchar(120) | 标题 |
| raw_input | text | 原始输入 |
| summary | text | 摘要 |
| content | text | 梦境正文 |
| interpretation | text | 轻解读，后续可选 |
| generation_style | varchar(32) | 生成风格 |
| visibility | varchar(32) | public / private / anonymous |
| status | varchar(32) | draft / published / reviewing / hidden / deleted |
| main_category | varchar(64) | 主分类 |
| tags | jsonb | 标签数组 |
| emotions | jsonb | 情绪数组 |
| like_count | int | 点赞数 |
| favorite_count | int | 收藏数 |
| comment_count | int | 评论数 |
| view_count | int | 浏览数 |
| published_at | timestamp | 发布时间 |
| created_at | timestamp | 创建时间 |
| updated_at | timestamp | 更新时间 |

索引：

```sql
index dreams_user_id_idx(user_id)
index dreams_status_visibility_idx(status, visibility)
index dreams_published_at_idx(published_at)
index dreams_main_category_idx(main_category)
gin index dreams_tags_gin(tags)
```

### 15.3 dream_dialogues

| 字段 | 类型 | 说明 |
|---|---|---|
| id | uuid | 主键 |
| dream_id | uuid | 梦境 ID |
| user_id | uuid | 用户 ID |
| role | varchar(32) | user / assistant |
| content | text | 对话内容 |
| round_index | int | 第几轮 |
| created_at | timestamp | 创建时间 |

### 15.4 comments

| 字段 | 类型 | 说明 |
|---|---|---|
| id | uuid | 主键 |
| dream_id | uuid | 梦境 ID |
| user_id | uuid | 评论用户 |
| parent_id | uuid | 父评论，可为空 |
| content | text | 评论内容 |
| like_count | int | 点赞数 |
| status | varchar(32) | visible / reviewing / hidden / deleted |
| created_at | timestamp | 创建时间 |
| updated_at | timestamp | 更新时间 |

### 15.5 likes

| 字段 | 类型 | 说明 |
|---|---|---|
| id | uuid | 主键 |
| user_id | uuid | 用户 ID |
| target_type | varchar(32) | dream / comment |
| target_id | uuid | 目标 ID |
| created_at | timestamp | 创建时间 |

唯一约束：

```sql
unique index likes_unique(user_id, target_type, target_id)
```

### 15.6 favorites

| 字段 | 类型 | 说明 |
|---|---|---|
| id | uuid | 主键 |
| user_id | uuid | 用户 ID |
| dream_id | uuid | 梦境 ID |
| created_at | timestamp | 创建时间 |

唯一约束：

```sql
unique index favorites_unique(user_id, dream_id)
```

### 15.7 dream_lists

| 字段 | 类型 | 说明 |
|---|---|---|
| id | uuid | 主键 |
| user_id | uuid | 创建者 |
| title | varchar(120) | 梦单标题 |
| description | text | 简介 |
| cover_url | text | 封面 |
| visibility | varchar(32) | public / private |
| dream_count | int | 梦境数量 |
| favorite_count | int | 被收藏数 |
| created_at | timestamp | 创建时间 |
| updated_at | timestamp | 更新时间 |

### 15.8 dream_list_items

| 字段 | 类型 | 说明 |
|---|---|---|
| id | uuid | 主键 |
| dream_list_id | uuid | 梦单 ID |
| dream_id | uuid | 梦境 ID |
| added_by | uuid | 添加用户 |
| created_at | timestamp | 创建时间 |

唯一约束：

```sql
unique index dream_list_items_unique(dream_list_id, dream_id)
```

### 15.9 notifications

| 字段 | 类型 | 说明 |
|---|---|---|
| id | uuid | 主键 |
| user_id | uuid | 接收用户 |
| actor_id | uuid | 触发用户 |
| type | varchar(32) | like / comment / reply / favorite / dream_list / system |
| target_type | varchar(32) | dream / comment / dream_list |
| target_id | uuid | 目标 ID |
| content | text | 通知内容 |
| is_read | boolean | 是否已读 |
| created_at | timestamp | 创建时间 |

### 15.10 reports

| 字段 | 类型 | 说明 |
|---|---|---|
| id | uuid | 主键 |
| reporter_id | uuid | 举报人 |
| target_type | varchar(32) | dream / comment / user |
| target_id | uuid | 目标 ID |
| reason | varchar(64) | 举报原因 |
| description | text | 补充说明 |
| status | varchar(32) | pending / resolved / rejected |
| created_at | timestamp | 创建时间 |
| resolved_at | timestamp | 处理时间 |

---

## 16. PC 与移动端适配细则

### 16.1 PC 端

| 页面 | 适配策略 |
|---|---|
| 登录页 | 背景图全屏 cover，表单固定在右侧，文案在左侧 |
| 梦境馆 | 左侧导航 + 主内容；卡片首屏 3 张，横向滚动更多 |
| 复原页 | 工作台最大 1320px，步骤卡片最大 960px - 1040px |
| 详情页 | 正文主栏 + 右侧信息栏 |
| 我的档案 | 三个统计卡 + 表格 |

### 16.2 移动端

| 页面 | 适配策略 |
|---|---|
| 登录页 | 文案上、表单下，背景图暗化 |
| 梦境馆 | 卡片单列纵向流，筛选按钮横向滑动 |
| 复原页 | 步骤独占屏幕，按钮固定在内容底部附近 |
| 详情页 | 正文优先，右侧信息模块下移 |
| 我的档案 | 统计卡纵向排列，表格改成卡片列表 |

### 16.3 触控规范

- 移动端按钮高度不低于 42px。
- 可点击区域最小 40px。
- 横向滚动区域需要可见部分下一张卡，提示用户可滑动。
- 输入框聚焦时避免被底部导航遮挡。

---

## 17. 部署与工程路线

### 17.1 MVP 里程碑

| 阶段 | 内容 | 目标 |
|---|---|---|
| M1 | 前端静态页面 + 路由 | 完成页面骨架 |
| M2 | 用户系统 + 数据库 | 完成登录注册和用户数据归属 |
| M3 | AI 复原链路 | 完成追问和生成预览 |
| M4 | 梦境保存发布 | 完成私密保存和公开发布 |
| M5 | 梦境馆和详情 | 完成内容消费闭环 |
| M6 | 评论、点赞、收藏 | 完成社区基础互动 |
| M7 | 响应式和动效打磨 | PC / 移动端验收 |

### 17.2 部署建议

MVP 阶段：

- 前端：Vercel。
- 后端：Railway / Render / 云服务器。
- 数据库：SQLite 本地文件，路径建议为 `data/unconscious-theatre.sqlite`。
- Redis：Upstash / 云 Redis。
- 文件：Cloudflare R2 / 阿里云 OSS。

生产阶段：

- 前端 CDN。
- 后端容器化部署。
- 数据库主从备份。
- AI 请求队列化。
- 日志、监控、告警接入。

### 17.3 安全与合规

1. 用户密码必须哈希存储。
2. 私密梦境默认仅本人可见。
3. 发布前提示隐私脱敏。
4. 评论和梦境正文需要敏感内容检测。
5. AI 生成内容需要保留生成记录，便于审核追踪。
6. 删除账号时需要支持删除或匿名化用户内容。

### 17.4 性能指标

| 指标 | 目标 |
|---|---|
| 首屏加载 | 3 秒内 |
| 梦境馆列表接口 | 500ms - 1000ms |
| AI 追问生成 | 3 秒 - 8 秒 |
| AI 正文生成 | 5 秒 - 15 秒 |
| 页面切换 | 300ms 内有反馈 |
| 移动端 Lighthouse | 80+ |
