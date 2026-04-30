# 🤖 Monibot — AI Team Monitoring Dashboard

**Monitor your AI agents at a glance.** Monibot is a lightweight dashboard for managing AI agent teams with real-time status, project tracking, budget control, and activity logs.

## 🎯 What is Monibot?

Inspired by [Paperclip AI](https://github.com/paperclipai/paperclip) and [HiClaw](https://github.com/agentscope-ai/hiclaw), Monibot provides a **Team Lead → Staff** hierarchy model where a central AI manager orchestrates and monitors multiple specialized agents.

```
┌─────────────────────────────────────────────────────────┐
│  🏢 AI TEAM DASHBOARD                         Settings │
├─────────────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────────────────┐ │
│  │  AGENT STATUS                                       │ │
│  │  🤖 Agent-A    ● Online  📊 Idle                 │ │
│  │  📱 Agent-B    ● Online  📊 Working             │ │
│  │  🧠 Agent-C    ● Offline  📊 --                │ │
│  └─────────────────────────────────────────────────────┘ │
│  ┌─────────────────────────────────────────────────────┐ │
│  │  ACTIVE PROJECTS                                    │ │
│  │  Project X — Agent-B ●●●○○ — 75% — Due: May 5    │ │
│  └─────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────┘
```

## 👥 Architecture

| Role | Description |
|------|-------------|
| **Team Lead** | Central AI manager (e.g. Hermes, OpenClaw) that orchestrates agents |
| **Agents** | Specialized workers (coding, social media, phone, etc.) |

Each agent sends **heartbeats** to the API, reporting:
- Status (online/offline/working/idle)
- Current task
- Progress %
- Budget spent

## ✨ Features

- [x] Real-time agent status (online/offline/working)
- [x] Task progress per agent
- [x] Project tracking with deadlines
- [x] Budget monitoring per agent
- [x] Activity log
- [x] Team Lead orchestration role
- [x] Mobile-friendly UI
- [ ] Heartbeat client libraries
- [ ] Alert system
- [ ] Cost alerts
- [ ] Historical analytics

## 🏗️ Architecture

```
├── apps/
│   └── dashboard/        # Next.js frontend
├── packages/
│   ├── api/             # FastAPI backend
│   └── agents/          # Heartbeat client examples
├── docs/                # Documentation
└── .github/
    └── workflows/       # CI/CD
```

## 🚀 Tech Stack

- **Frontend**: Next.js 14 (TypeScript)
- **Backend**: FastAPI (Python)
- **Storage**: SQLite (simple, no DB setup)
- **Deployment**: Docker + GitHub Actions

## 📦 Installation

```bash
# Clone
git clone https://github.com/maatsyah/monibot.git
cd monibot

# Setup backend
cd packages/api
pip install -r requirements.txt
uvicorn main:app --reload

# Setup frontend (new terminal)
cd apps/dashboard
npm install
npm run dev
```

Open http://localhost:3000

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/agents` | List all agents |
| POST | `/agents/{id}/heartbeat` | Agent heartbeat |
| GET | `/projects` | List all projects |
| POST | `/projects` | Create project |
| GET | `/activities` | Activity log |
| GET | `/summary` | Dashboard summary |

### Heartbeat Example

```bash
curl -X POST http://localhost:8000/agents/agent-1/heartbeat \
  -H "Content-Type: application/json" \
  -d '{"status": "working", "current_task": "Building API", "progress": 75, "budget_spent": 12.50}'
```

## 🤝 Contributing

Contributions welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) for details.

## 📄 License

MIT — see [LICENSE](LICENSE)

---

**Built with ❤️ for AI Team Operations**
