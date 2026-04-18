# CCRemote

Multi-agent bridge service between **Feishu (Lark) bots** and **Claude Code**. Each agent gets its own Feishu app credentials, Claude model configuration, and conversation session pool — all managed through a cyberpunk-themed web dashboard.

## Features

- **Multi-Agent** — Run multiple Feishu bots simultaneously, each backed by Claude Code with independent sessions
- **Scheduled Tasks** — Cron-based tasks that trigger Claude and post results to Feishu chats
- **Chat History** — Full conversation persistence with per-session browsing in the dashboard
- **Real-time Dashboard** — WebSocket-powered status updates, agent management, execution history
- **Session Continuity** — Automatic Claude session resume within configurable timeout windows

## Architecture

```
packages/
├── shared/     # TypeScript type definitions (API contracts)
├── server/     # Express + WebSocket backend
│   ├── api/        # REST routes + WS handler
│   ├── bridge/     # Feishu ↔ Claude message bridge
│   ├── db/         # SQLite (Drizzle ORM + better-sqlite3)
│   ├── repositories/
│   └── services/
└── frontend/   # React 19 + Vite + Tailwind v4
    ├── pages/      # Dashboard, Agents, Tasks, Executions, Chat History
    ├── hooks/      # React Query hooks
    └── components/ # Layout, shared UI
```

**Stack:** Node.js, Express 5, SQLite, Drizzle ORM, Claude Agent SDK, Feishu Node SDK (WebSocket), React 19, Vite 6, Tailwind CSS v4, TanStack React Query, Playwright, Vitest.

## Quick Start

### Prerequisites

- Node.js >= 18
- A [Feishu Open Platform](https://open.feishu.cn) bot app (App ID + Secret)

### Setup

```bash
# Install dependencies
npm install

# Copy and configure environment
cp .env.example .env
# Edit .env with your Feishu credentials and Claude settings

# Start development (server + frontend)
npm run dev          # Backend on :3000
npm run dev:frontend # Frontend on :5173
```

### Environment Variables

| Variable | Description |
|----------|-------------|
| `FEISHU_APP_ID` | Feishu app ID (fallback single-agent mode) |
| `FEISHU_APP_SECRET` | Feishu app secret |
| `CLAUDE_WORKING_DIR` | Working directory for Claude Code |
| `CLAUDE_MAX_TURNS` | Max Claude turns per message (default: 10) |
| `CLAUDE_SESSION_TIMEOUT_MS` | Session timeout in ms (default: 1800000) |
| `API_PORT` | HTTP server port (default: 3000) |
| `DATABASE_PATH` | SQLite database path (default: ./data/ccremote.db) |

## Usage

1. **Create an Agent** via the dashboard — provide a name, Feishu app credentials, model selection, and optional soul/system prompt
2. **Activate** the agent — it auto-connects to Feishu via WebSocket
3. **Chat** with the bot in Feishu — messages are routed to Claude Code and responses sent back
4. **View Chat History** — click the chat icon on any agent card to browse sessions and messages
5. **Schedule Tasks** — create cron-based tasks to run Claude prompts on a schedule

### Bot Commands

| Command | Description |
|---------|-------------|
| `/new` | Reset conversation session |
| `/status` | Show current session info |
| `/help` | Display available commands |

## API

| Endpoint | Description |
|----------|-------------|
| `GET /api/health` | Health check |
| `GET /api/stats` | Dashboard statistics |
| `GET/POST /api/agents` | Agent CRUD |
| `POST /api/agents/:id/restart` | Restart agent bridge |
| `GET/POST /api/tasks` | Task CRUD |
| `POST /api/tasks/:id/run` | Run task immediately |
| `GET /api/executions` | Execution history (paginated) |
| `GET /api/chat/:agentId/sessions` | Chat session list |
| `GET /api/chat/:agentId/sessions/:sessionId/messages` | Session messages |
| `WS /ws/status` | Real-time status updates |

## Testing

```bash
npm run test:unit    # Vitest unit tests (52 tests)
npm run test:e2e     # Playwright E2E tests
npm run test         # All tests
```

## Database

SQLite with Drizzle ORM. Tables: `agents`, `scheduled_tasks`, `task_executions`, `messages`.

```bash
npm run db:generate  # Generate Drizzle migrations
npm run db:migrate   # Apply migrations
```

## License

Private
