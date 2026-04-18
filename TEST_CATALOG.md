# CCRemote 测试用例目录

> 代码变更后运行 `npm test` (根目录) 即可执行全部测试。

## 快速命令

```bash
# 运行全部测试（单元 + E2E）
npm test

# 仅运行后端单元测试
npm run test:unit

# 仅运行前端 E2E 测试（需要先启动服务）
npm run test:e2e

# 启动服务 + 运行全部测试
npm run test:all
```

---

## 后端单元测试 (Vitest) — 49 tests

### 1. utils.test.ts

| # | 测试套件 | 测试用例 | 说明 |
|---|---------|---------|------|
| 1 | extractTextFromContent | should extract text from valid JSON content | 从飞书消息 JSON 中提取文本 |
| 2 | extractTextFromContent | should remove @mention placeholders | 移除 @提及占位符 |
| 3 | extractTextFromContent | should handle multiple mentions | 处理多个 @提及 |
| 4 | extractTextFromContent | should return raw content on invalid JSON | 无效 JSON 返回原始内容 |
| 5 | extractTextFromContent | should return empty string for empty text | 空文本返回空字符串 |
| 6 | extractTextFromContent | should handle content without text field | 处理无 text 字段的内容 |
| 7 | splitMessage | should not split short messages | 短消息不拆分 |
| 8 | splitMessage | should split at newline boundaries | 按换行拆分长消息 |
| 9 | splitMessage | should hard split when no newline found | 无换行时硬拆分 |
| 10 | splitMessage | should handle empty string | 处理空字符串 |
| 11 | parseCommand | should detect /new command | 识别 /new 命令 |
| 12 | parseCommand | should detect /help command | 识别 /help 命令 |
| 13 | parseCommand | should detect /status command | 识别 /status 命令 |
| 14 | parseCommand | should parse command with args | 解析带参数的命令 |
| 15 | parseCommand | should return isCommand false for regular text | 普通文本非命令 |
| 16 | parseCommand | should handle leading whitespace | 处理前导空格 |

### 2. session-manager.test.ts

| # | 测试套件 | 测试用例 | 说明 |
|---|---------|---------|------|
| 17 | SessionManager | should return null for unknown user | 未知用户返回 null |
| 18 | SessionManager | should store and retrieve a session | 存储和获取会话 |
| 19 | SessionManager | should update session on set | 更新会话 |
| 20 | SessionManager | should track processing state | 跟踪处理状态 |
| 21 | SessionManager | should return false for processing state of unknown user | 未知用户处理状态为 false |
| 22 | SessionManager | should reset a session | 重置会话 |
| 23 | SessionManager | should track session count | 跟踪会话数量 |
| 24 | SessionManager | should expire sessions after timeout | 会话超时过期 |
| 25 | SessionManager | should touch to keep session alive | touch 保持会话活跃 |

### 3. claude-client.test.ts

| # | 测试套件 | 测试用例 | 说明 |
|---|---------|---------|------|
| 26 | ClaudeClient | should send a new message and return result | 发送新消息并返回结果 |
| 27 | ClaudeClient | should resume an existing session | 恢复已有会话 |
| 28 | ClaudeClient | should handle error_during_execution | 处理执行错误 |
| 29 | ClaudeClient | should handle error_max_turns | 处理最大轮次错误 |
| 30 | ClaudeClient | should return fallback text when no content | 无内容时返回兜底文本 |
| 31 | ClaudeClient | should propagate query errors | 传播查询错误 |

### 4. message-handler.test.ts

| # | 测试套件 | 测试用例 | 说明 |
|---|---------|---------|------|
| 32 | MessageHandler > normal messages | should send user message to Claude and reply | 用户消息转发到 Claude 并回复 |
| 33 | MessageHandler > normal messages | should resume existing session | 恢复已有会话 |
| 34 | MessageHandler > normal messages | should handle Claude errors gracefully | 优雅处理 Claude 错误 |
| 35 | MessageHandler > normal messages | should strip @mention from group messages | 群消息中移除 @提及 |
| 36 | MessageHandler > commands | should handle /new command | 处理 /new 新建会话命令 |
| 37 | MessageHandler > commands | should handle /help command | 处理 /help 帮助命令 |
| 38 | MessageHandler > commands | should handle /status with no session | 无会话时 /status |
| 39 | MessageHandler > commands | should handle /status with active session | 有会话时 /status |
| 40 | MessageHandler > commands | should handle unknown commands | 处理未知命令 |
| 41 | MessageHandler > empty messages | should ignore empty text | 忽略空消息 |

### 5. reaction-manager.test.ts

| # | 测试套件 | 测试用例 | 说明 |
|---|---------|---------|------|
| 42 | ReactionManager > addThinking | should add OnIt reaction and return reaction_id | 添加 OnIt 表情并返回 ID |
| 43 | ReactionManager > addThinking | should return null on failure without throwing | 失败时返回 null 不抛异常 |
| 44 | ReactionManager > removeReaction | should delete reaction by id | 按 ID 删除表情 |
| 45 | ReactionManager > removeReaction | should not throw on failure | 失败时不抛异常 |
| 46 | ReactionManager > addDone | should add DONE reaction | 添加 DONE 表情 |
| 47 | ReactionManager > addDone | should not throw on failure | 失败时不抛异常 |
| 48 | ReactionManager > finishProcessing | should remove thinking and add done | 移除思考表情并添加完成表情 |
| 49 | ReactionManager > finishProcessing | should skip removal if no thinking reaction id | 无思考表情 ID 时跳过移除 |

---

## 前端 E2E 测试 (Playwright) — 12 tests

### 6. dashboard.spec.ts

| # | 测试套件 | 测试用例 | 说明 |
|---|---------|---------|------|
| 50 | Dashboard | should display dashboard with stats cards | 展示仪表盘统计卡片 |
| 51 | Dashboard | should display agent status section | 展示 Agent 状态区块 |
| 52 | Dashboard | should navigate to agents page | 导航到 Agents 页面 |
| 53 | Dashboard | should navigate to tasks page | 导航到 Tasks 页面 |
| 54 | Dashboard | should navigate to executions page | 导航到 Executions 页面 |

### 7. agents.spec.ts

| # | 测试套件 | 测试用例 | 说明 |
|---|---------|---------|------|
| 55 | Agents | should display agents page with create button | 展示 Agents 页面和创建按钮 |
| 56 | Agents | should navigate to new agent form | 导航到新建 Agent 表单 |
| 57 | Agents | should show agent form fields | 展示 Agent 表单字段 |
| 58 | Agents | should validate required fields on submit | 提交时校验必填字段 |

### 8. tasks.spec.ts

| # | 测试套件 | 测试用例 | 说明 |
|---|---------|---------|------|
| 59 | Tasks | should display tasks page with create button | 展示 Tasks 页面和创建按钮 |
| 60 | Tasks | should navigate to new task form | 导航到新建 Task 表单 |
| 61 | Tasks | should show task form fields | 展示 Task 表单字段 |

---

## 测试覆盖统计

| 类型 | 框架 | 文件数 | 用例数 | 状态 |
|------|------|--------|--------|------|
| 单元测试 | Vitest | 5 | 49 | ALL PASS |
| E2E 测试 | Playwright | 3 | 12 | ALL PASS |
| **合计** | | **8** | **61** | **ALL PASS** |

---

## 添加新测试的指引

### 后端单元测试
- 目录: `packages/server/tests/`
- 框架: Vitest
- 命名: `*.test.ts`
- 运行: `cd packages/server && npx vitest run`

### 前端 E2E 测试
- 目录: `packages/frontend/tests/`
- 框架: Playwright (Chromium)
- 命名: `*.spec.ts`
- 运行: `cd packages/frontend && npx playwright test`
- 前置: 需启动 backend (:3000) 和 frontend (:5173)
