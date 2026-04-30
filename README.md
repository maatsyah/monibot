# 🤖 Monibot — AI Team Monitoring Dashboard

**One dashboard to rule them all.** Monibot gives you real-time visibility into your entire AI agent fleet — who's online, what they're working on, and how budgets are tracking.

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
| **Team Lead** | Central AI manager that orchestrates agents |
| **Agents** | Specialized workers (coding, social media, research, etc.) |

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
- **Backend**: FastAPI (Python 3.12+)
- **Storage**: SQLite (simple, no DB setup)
- **Runtime**: Node.js 18+, Python 3.12+

---

## 📦 Installation

### Prerequisites

| Tool | Version | Install |
|------|---------|---------|
| Node.js | 18+ | [nodejs.org](https://nodejs.org) |
| Python | 3.12+ | [python.org](https://python.org) |
| npm | 9+ | Comes with Node.js |

### Step 1 — Clone

```bash
git clone https://github.com/maatsyah/monibot.git
cd monibot
```

### Step 2 — Backend

```bash
cd packages/api

# Create virtual environment (recommended)
python3 -m venv venv
source venv/bin/activate    # Linux/macOS
# venv\Scripts\activate     # Windows

# Install dependencies
pip install -r requirements.txt

# Start backend
uvicorn main:app --host 0.0.0.0 --port 8000
```

Backend running at: `http://localhost:8000`

### Step 3 — Frontend

Open a **new terminal**:

```bash
cd apps/dashboard
npm install
npm run dev -- --port 3002
```

> ⚠️ **Port 3000 is used by many systems.** If you get an error, try `--port 3002` or any available port.

Frontend running at: `http://localhost:3002`

### Step 4 — Open Dashboard

```
http://localhost:3002
```

The dashboard auto-refreshes every 10 seconds.

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/agents` | List all agents |
| GET | `/agents/{id}` | Get single agent |
| POST | `/agents/{id}/heartbeat` | Agent heartbeat |
| GET | `/projects` | List all projects |
| POST | `/projects` | Create project |
| PATCH | `/projects/{id}` | Update project |
| GET | `/activities` | Activity log |
| GET | `/summary` | Dashboard summary |

### Heartbeat Example

```bash
curl -X POST http://localhost:8000/agents/agent-1/heartbeat \
  -H "Content-Type: application/json" \
  -d '{"status": "working", "current_task": "Building API", "progress": 75, "budget_spent": 12.50}'
```

### Response

```json
{
  "summary": {
    "total_agents": 3,
    "online_agents": 1,
    "total_projects": 2,
    "active_projects": 2
  },
  "agents": [...],
  "projects": [...],
  "recent_activities": [...]
}
```

---

## ⚙️ Configuration

### Environment Variables

Create `.env.local` in `apps/dashboard/`:

```env
# Backend API URL
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### Add/Remove Agents

Edit `packages/api/main.py` — look for `demo_agents` in `init_db()`:

```python
demo_agents = [
    ("agent-1", "Agent-Alpha", "openclaw", "Social Media & Telegram", "online", "Posting updates", 80, 15.00, 100, datetime.now().isoformat()),
    ("agent-2", "Agent-Beta", "nanobot", "Coding & Automation", "idle", None, 0, 0, 50, datetime.now().isoformat()),
    ("agent-3", "Agent-Gamma", "qwenpaw", "Research & Analysis", "offline", None, 0, 0, 75, None),
]
```

### Agent ID Reference

| ID | Platform | Purpose |
|----|----------|---------|
| `agent-1` | openclaw | Social media, Telegram, phone |
| `agent-2` | nanobot | Coding, automation |
| `agent-3` | qwenpaw | Research, analysis |

---

## 🔧 Troubleshooting

### Port already in use

```bash
# Find what's using port 8000
lsof -i :8000

# Find what's using port 3000/3002
lsof -i :3000
```

### Backend won't start — "Module not found"

```bash
pip install fastapi uvicorn pydantic
```

### Frontend won't start — "EADDRINUSE"

```bash
# Kill existing process
kill $(lsof -t -i:3000)

# Or use a different port
npm run dev -- --port 3002
```

### Database reset

```bash
rm packages/api/monibot.db
# Restart backend — database re-initializes automatically
```

### CORS errors

The API allows all origins by default (`allow_origins=["*"]`). If you restrict this, update `main.py`:

```python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3002"],  # Your frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

### Empty dashboard

If agents don't appear, the database may be empty. Restart the backend — demo data seeds automatically on first run.

---

## 🤝 Contributing

Contributions welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) for details.

## 📄 License

MIT — see [LICENSE](LICENSE)

---

**Built with ❤️ for AI Team Operations**
