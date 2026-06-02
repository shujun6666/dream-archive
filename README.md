# 无意识剧场
<img width="1512" height="859" alt="截屏2026-06-02 22 17 49" src="https://github.com/user-attachments/assets/aab795e6-f42f-4d4b-b539-95e76f1b74a5" />
<img width="1511" height="857" alt="截屏2026-06-02 22 18 52" src="https://github.com/user-attachments/assets/cc1bd0d0-479b-4db1-aba6-2297c114d611" />

无意识剧场是一个 AI 梦境复原社区原型。用户可以输入醒来后还记得的梦境碎片，通过分步追问生成标题、摘要和标签，并在梦境馆中浏览、点赞、收藏、评论或保存到个人档案。

当前仓库包含两套内容：

- React + Vite 版本：`src/`、`server/`、`tests/`，用于开发、测试和后续扩展。
- 静态高保真原型：`prototype.html`、`prototype.css`、`prototype.js`，对应早期可交互页面。

## 功能概览

- 登录、注册、访客体验和本地登录态模拟。
- 梦境馆首页，支持推荐、最新、热门切换。
- AI 梦境复原三步流程：梦境碎片、多轮 AI 追问、生成预览。
- 梦境详情页，包含正文、标签、评论、点赞、收藏和加入梦单。
- 我的档案页，展示记录数、发布数、私密保存数和最近梦境。
- Node API + SQLite 数据层，包含用户、会话、梦境、对话、评论、点赞和收藏等基础表结构。
- DeepSeek API 接入，用于生成 AI 追问和梦境预览；未配置密钥时自动使用本地兜底逻辑。

## 技术栈

- 前端：React 19、Vite 7
- 后端：Node.js 原生 HTTP 服务
- 数据库：Node `node:sqlite` + SQLite
- AI：DeepSeek Chat Completions API
- 测试：Node test runner、Vitest、Testing Library

后端使用了 Node 的内置 SQLite 能力，建议使用 Node.js 22+。如果只运行前端原型，Node.js 20.19+ 通常也可以；如果要启动 API 和后端测试，请使用支持 `node:sqlite` 的 Node 版本。

## 目录结构

```text
.
├── src/                     # React 应用源码
│   ├── App.jsx              # 页面和交互主组件
│   ├── main.jsx             # React 入口
│   ├── styles.css           # 应用样式
│   └── core/                # 登录、梦境目录、复原流程等核心逻辑
├── server/
│   ├── ai/                  # DeepSeek API 适配层
│   ├── api/                 # HTTP API 服务
│   └── db/                  # SQLite 表结构与仓储层
├── tests/                   # 单元、API、组件测试
├── scripts/                 # Windows / PyCharm PowerShell 辅助脚本
├── public/                  # Vite 静态资源
├── prototype.*              # 静态高保真原型
├── ED设计文档_无意识剧场.md
├── 无意识剧场_网页版全功能PRD_V2.0.md
└── 启动说明_PyCharm.md
```

## 本地启动

安装依赖：

```bash
npm install
```

配置 DeepSeek API。复制 `.env.example` 为 `.env`，填入你的 key：

```bash
cp .env.example .env
```

```text
DEEPSEEK_API_KEY=sk-your-deepseek-api-key
DEEPSEEK_BASE_URL=https://api.deepseek.com
DEEPSEEK_MODEL=deepseek-v4-flash
DEEPSEEK_TIMEOUT_MS=30000
VITE_API_BASE_URL=http://127.0.0.1:8787
```

后端只从环境变量读取 `DEEPSEEK_API_KEY`，不要把真实 key 写进前端代码或提交到 GitHub。根据 DeepSeek 官方文档，当前 OpenAI 兼容接口地址是 `https://api.deepseek.com/chat/completions`，推荐模型为 `deepseek-v4-flash` 或 `deepseek-v4-pro`。

启动后端 API：

```bash
npm run api
```

默认地址：

```text
http://127.0.0.1:8787
```

健康检查：

```text
http://127.0.0.1:8787/api/v1/health
```

再打开一个终端启动前端：

```bash
npm run dev
```

默认访问：

```text
http://127.0.0.1:5173
```

## PyCharm 启动

如果在 Windows 的 PyCharm PowerShell 里遇到 `node` 找不到，可以使用项目内置脚本：

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\install.ps1
powershell -ExecutionPolicy Bypass -File .\scripts\start-api.ps1
powershell -ExecutionPolicy Bypass -File .\scripts\start-web.ps1
```

更详细的 PyCharm 说明见 `启动说明_PyCharm.md`。

## 常用命令

```bash
npm run api             # 启动后端 API
npm run dev             # 启动前端开发服务
npm run build           # 构建生产包到 dist/
npm run preview         # 预览生产构建
npm run test:unit       # 运行核心逻辑和 API 测试
npm run test:component  # 运行 React 组件测试
npm test                # 运行全部测试
```

## API 摘要

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/api/v1/health` | 健康检查 |
| POST | `/api/v1/auth/register` | 注册账号 |
| POST | `/api/v1/auth/login` | 登录并获取 token |
| GET | `/api/v1/auth/me` | 获取当前用户 |
| GET | `/api/v1/dreams` | 获取公开梦境列表 |
| GET | `/api/v1/dreams/:id` | 获取梦境详情 |
| POST | `/api/v1/restore/questions` | 根据碎片生成追问 |
| POST | `/api/v1/restore/follow-up` | 根据已补充对话继续追问 |
| POST | `/api/v1/restore/preview` | 用户不再补充后生成梦境预览 |
| POST | `/api/v1/restore/publish` | 发布梦境 |

需要登录的接口使用：

```text
Authorization: Bearer <access_token>
```

`/api/v1/restore/questions`、`/api/v1/restore/follow-up` 和 `/api/v1/restore/preview` 会优先调用 DeepSeek。第二步中用户每补充一次，前端都会调用 `/api/v1/restore/follow-up` 生成下一轮追问；用户点击“不再补充，生成预览”后再调用 `/api/v1/restore/preview`。响应中的 `provider` 字段用于标识来源：

```text
deepseek  # 已调用 DeepSeek
fallback  # 未配置 key 或调用失败，使用本地兜底
```

## 数据库

默认 SQLite 文件位置：

```text
data/unconscious-theatre.sqlite
```

首次启动 API 时会自动建表并写入示例梦境。需要重置本地数据时，停止 API 后删除 `data/unconscious-theatre.sqlite`，再重新启动 API。

## 测试与构建状态

当前已验证：

```bash
npm test
npm run build
```

浏览器手动验证过访客登录、梦境馆、复原流程、多轮追问和预览生成。
