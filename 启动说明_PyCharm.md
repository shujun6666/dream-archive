# PyCharm 启动说明

## 1. 打开项目

在 PyCharm 中选择 `File -> Open`，打开项目目录：

```powershell
D:\桌面\fsj-vibe
```

后续命令都在 PyCharm 底部的 `Terminal` 中执行，确保当前路径是项目根目录。

## 2. 为什么会出现 node 报错

你截图里的报错：

```powershell
node : 无法将“node”项识别为 cmdlet、函数、脚本文件或可运行程序的名称
```

原因是 PyCharm 的 PowerShell 环境没有识别到 Node.js 路径，不是项目代码错误。

项目里已经补了 `scripts` 启动脚本，会自动寻找本机可用的 `node.exe`，所以不要再直接运行：

```powershell
node .tools\npm\bin\npm-cli.js run api
```

改用下面的脚本命令。

## 3. 安装依赖

如果 `node_modules` 已经存在，可以跳过这一步。

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\install.ps1
```

如果 PowerShell 提示禁止运行脚本，也继续使用上面这种带 `-ExecutionPolicy Bypass` 的写法。

## 4. 启动后端 API

如果要接入 DeepSeek，请先在项目根目录新建 `.env` 文件。可以复制 `.env.example`，再把 `DEEPSEEK_API_KEY` 改成你的真实 key：

```powershell
copy .env.example .env
```

`.env` 示例：

```text
DEEPSEEK_API_KEY=sk-your-deepseek-api-key
DEEPSEEK_BASE_URL=https://api.deepseek.com
DEEPSEEK_MODEL=deepseek-v4-flash
DEEPSEEK_TIMEOUT_MS=30000
VITE_API_BASE_URL=http://127.0.0.1:8787
```

不要把真实 API Key 提交到 GitHub。项目已经在 `.gitignore` 里忽略 `.env`。

在 PyCharm 打开第一个 Terminal，执行：

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\start-api.ps1
```

看到类似下面的输出表示后端启动成功：

```powershell
API: http://127.0.0.1:8787
```

健康检查地址：

```text
http://127.0.0.1:8787/api/v1/health
```

SQLite 数据库默认保存在：

```powershell
data\unconscious-theatre.sqlite
```

需要重置本地数据时，可以先停止后端，再删除这个 sqlite 文件，重新启动后端会自动初始化基础数据。

## 5. 启动前端页面

保留后端 Terminal 不要关闭。再打开第二个 PyCharm Terminal，执行：

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\start-web.ps1
```

看到类似下面的输出表示前端启动成功：

```powershell
Web: http://127.0.0.1:5173
```

浏览器访问：

```text
http://127.0.0.1:5173
```

## 6. 运行测试

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\test.ps1
```

这会运行：

- 后端 API 测试
- 核心业务逻辑单元测试
- React 组件测试

## 7. 构建生产包

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\build.ps1
```

构建产物会生成到：

```powershell
dist
```

## 8. 常见问题

### node 仍然找不到

先确认项目脚本是否能找到 Codex 自带的 Node：

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\test.ps1
```

如果仍然提示 `node.exe was not found`，建议安装 Node.js 20+，然后重新打开 PyCharm。

### 端口被占用

如果 `8787` 被占用，可以临时换 API 端口：

```powershell
$env:PORT="8788"
powershell -ExecutionPolicy Bypass -File .\scripts\start-api.ps1
```

如果 `5173` 被占用，可以先关闭之前打开的前端终端，再重新运行 `start-web.ps1`。

### 启动顺序

推荐顺序：

1. 先启动后端 API。
2. 再启动前端 Web。
3. 打开 `http://127.0.0.1:5173`。
