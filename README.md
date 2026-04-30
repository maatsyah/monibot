# 🤖 Monibot — AI Department Monitoring Dashboard

**Monitor your AI team at a glance.** Monibot is a lightweight dashboard for managing AI agents (Adam, Habib, Huda) with real-time status, project tracking, budget control, and activity logs.

## 🎯 What is Monibot?

Monibot is inspired by [Paperclip AI](https://github.com/paperclipai/paperclip) and [HiClaw](https://github.com/agentscope-ai/hiclaw), but designed to be simpler and more focused on the **Team Lead → Staff** hierarchy model.

```
┌─────────────────────────────────────────────────────────┐
│  🏢 AI DEPARTMENT DASHBOARD                   Settings │
│  Director: Hays Lazir | Team Lead: Hawa                  │
├─────────────────────────────────────────────────────────┤
│  ┌─────────────────────────────────────────────────────┐ │
│  │  TEAM STATUS                                        │ │
│  │  🤖 ADAM (NanoBot)     ● Online  📊 Idle          │ │
│  │  📱 HABIB (OpenClaw)   ● Online  📊 Working      │ │
│  │  🧠 HUDA (QwenPaw)     ● Offline  📊 --          │ │
│  └─────────────────────────────────────────────────────┘ │
│  ┌─────────────────────────────────────────────────────┐ │
│  │  ACTIVE PROJECTS                                    │ │
│  │  Project: Signage Mahkamah — Habib ●●●○○ — 75%    │ │
│  └─────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────┘
```

## 👥 AI Department Structure

| Role | Name | Platform | Specialty |
|------|------|----------|-----------|
| **Director** | Hays Lazir | — | Owner, gives directives |
| **Team Lead** | Hawa | VPS Hawa | Orchestrates, plans, routes tasks |
| **Staff** | Adam | NanoBot (VPS Hawa) | Coding, automation |
| **Staff** | Habib | OpenClaw (VPS Habib) | Telegram, social media, phone |
| **Staff** | Huda | QwenPaw (TBD) | TBD |

## ✨ Features

- [x] Real-time staff status (online/offline/working)
- [x] Task progress per agent
- [x] Project tracking with deadlines
- [x] Budget monitoring per agent
- [x] Activity log
- [x] Team Lead (Hawa) orchestration role
- [x] Mobile-friendly UI
- [ ] Heartbeat integration (per agent)
- [ ] Alert system
- [ ] Cost alerts
- [ ] Historical analytics

## 🏗️ Architecture

```
├── apps/
│   └── dashboard/        # Next.js frontend
├── packages/
│   ├── api/             # FastAPI backend
│   └── agents/          # Agent heartbeat clients
├── docs/                # Documentation
└── .github/
    └── workflows/        # CI/CD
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

# Setup frontend
cd apps/dashboard
npm install
npm run dev
```

## 🤝 Contributing

Contributions welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) for details.

## 📄 License

MIT — see [LICENSE](LICENSE)

---

**Built with ❤️ for AI Department Operations**
