# CCRemote 系统设计方案

## 1. 概述

CCRemote 是一个桥接服务，允许用户通过飞书应用机器人与本机运行的 Claude Code 进行对话。用户在飞书中发送消息给机器人，机器人将消息转发至本地 Claude Code 实例处理，并将响应返回飞书。

## 2. 架构设计

### 2.1 整体架构

```
┌─────────────┐    WebSocket     ┌──────────────────┐    Subprocess    ┌─────────────┐
│  飞书客户端   │ ◄──────────────► │   CCRemote 服务   │ ◄──────────────► │ Claude Code  │
│  (用户)      │                  │  (本机 Node.js)   │                  │  (本机 CLI)  │
└─────────────┘                  └──────────────────┘                  └─────────────┘
       │                                  │
       │  im.message.receive_v1           │  @anthropic-ai/claude-agent-sdk
       │  (事件订阅)                       │  query() API
       │                                  │
       ▼                                  ▼
  飞书开放平台                        会话管理器
  (长连接推送)                     (SessionManager)
```

### 2.2 核心模块

| 模块 | 职责 |
|------|------|
| `FeishuClient` | 飞书 SDK 封装，管理 WebSocket 连接和消息收发 |
| `ClaudeClient` | Claude Agent SDK 封装，管理 Claude Code 子进程和会话 |
| `SessionManager` | 用户会话管理，维护飞书用户 ↔ Claude Code 会话映射 |
| `MessageHandler` | 消息处理管道，协调飞书消息接收和 Claude 响应 |
| `App` | 应用入口，组装依赖和启动服务 |

### 2.3 通信方式选择

**飞书端：WebSocket 长连接模式**
- 无需公网 IP 或域名
- 无需 ngrok/内网穿透
- SDK 内置鉴权，无需手动解密
- 适合本机开发和单机部署

**Claude Code 端：Agent SDK V1 `query()` API**
- 支持流式响应 (`includePartialMessages`)
- 内置会话管理 (`resume`/`continue`)
- 支持自定义权限控制 (`canUseTool`)
- 支持 pre-warming (`startup()`)

## 3. 技术栈

| 技术 | 选型 | 版本 |
|------|------|------|
| 运行时 | Node.js | >= 18 |
| 语言 | TypeScript | 5.x |
| 飞书 SDK | @larksuiteoapi/node-sdk | latest |
| Claude SDK | @anthropic-ai/claude-agent-sdk | latest |
| 构建工具 | tsx (dev) / tsc (build) | latest |
| 测试框架 | Vitest | latest |
| 包管理器 | npm | - |

## 4. 数据流

### 4.1 消息处理流程

```
用户发送消息 → 飞书推送事件 → WSClient 接收
  → MessageHandler.handle()
    → SessionManager.getOrCreate(openId)
    → ClaudeClient.query(prompt, sessionId?)
      → 流式接收 Claude 响应
      → 拼接完整响应文本
    → FeishuClient.sendMessage(chatId, text)
  → 用户收到回复
```

### 4.2 会话管理流程

```
新用户消息:
  SessionManager.getOrCreate(openId)
    → 查找现有会话 → 找到 → 返回 sessionId (resume 模式)
    → 查找现有会话 → 未找到 → 创建新会话 → 存储映射

用户发送 /new:
  SessionManager.reset(openId)
    → 删除会话映射 → 下次消息创建新会话

会话过期 (30分钟无活动):
  SessionManager.cleanup()
    → 遍历会话 → 删除过期映射
```

## 5. 详细设计

### 5.1 配置管理

```typescript
interface Config {
  feishu: {
    appId: string;
    appSecret: string;
  };
  claude: {
    workingDir: string;           // Claude Code 工作目录
    maxTurns: number;             // 最大推理轮次，默认 10
    allowedTools: string[];       // 允许的工具列表
    sessionTimeoutMs: number;     // 会话超时时间，默认 30 分钟
  };
}
```

### 5.2 会话管理器

```typescript
interface Session {
  sessionId: string;    // Claude Code 会话 ID
  openId: string;       // 飞书用户 Open ID
  chatId: string;       // 飞书对话 ID
  lastActiveAt: number; // 最后活跃时间戳
  isProcessing: boolean; // 是否正在处理消息
}
```

- 使用 `Map<string, Session>` 存储用户会话映射 (key = openId)
- 定时清理过期会话 (30 分钟无活动)
- 支持并发控制：同一用户的消息排队处理

### 5.3 消息格式处理

**输入处理：**
- 文本消息：提取 `content.text`，去除 @bot 的 mention 占位符
- 非文本消息：回复提示仅支持文本消息

**输出处理：**
- Claude 响应可能包含 Markdown，飞书文本消息支持部分 Markdown
- 长消息截断：飞书单条消息有 150KB 限制，超长响应分段发送
- 代码块保留格式

### 5.4 指令系统

| 指令 | 功能 |
|------|------|
| `/new` | 重置会话，开始新对话 |
| `/status` | 查看当前会话状态 |
| `/help` | 显示帮助信息 |

### 5.5 错误处理

| 场景 | 处理方式 |
|------|----------|
| Claude Code 超时 | 30 秒超时，通知用户重试 |
| Claude Code 进程崩溃 | 捕获异常，通知用户，重建会话 |
| 飞书 WebSocket 断连 | SDK 内置自动重连 |
| 用户消息排队 | 正在处理时告知用户"正在思考" |
| 飞书发送失败 | 重试 2 次后放弃 |

### 5.6 安全考虑

- App Secret 通过环境变量注入，不硬编码
- Claude Code 工具权限限制在 Read/Edit/Glob/Grep/Bash
- 消息日志脱敏处理
- 不在飞书消息中暴露系统路径

## 6. 项目结构

```
CCRemote/
├── src/
│   ├── index.ts              # 入口
│   ├── config.ts             # 配置管理
│   ├── feishu-client.ts      # 飞书 SDK 封装
│   ├── claude-client.ts      # Claude Agent SDK 封装
│   ├── session-manager.ts    # 会话管理
│   ├── message-handler.ts    # 消息处理管道
│   └── utils.ts              # 工具函数
├── tests/
│   ├── session-manager.test.ts
│   ├── message-handler.test.ts
│   ├── claude-client.test.ts
│   └── utils.test.ts
├── package.json
├── tsconfig.json
└── .env.example
```

## 7. 部署与运行

```bash
# 安装依赖
npm install

# 配置环境变量
cp .env.example .env
# 编辑 .env 填入飞书应用凭证

# 开发模式运行
npm run dev

# 构建并运行
npm run build
npm start
```

## 8. 限制与约束

- 飞书事件回调需在 3 秒内响应（WebSocket 模式下 SDK 自动处理）
- Claude Code 单次推理可能耗时较长，采用异步处理
- 同一用户同时只处理一条消息，后续消息排队
- 会话基于内存存储，服务重启后需重新创建
