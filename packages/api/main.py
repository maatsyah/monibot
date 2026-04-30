"""
Monibot API — AI Team Monitoring Backend
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
import sqlite3
import json

app = FastAPI(title="Monibot API", version="0.1.0")

# CORS for dashboard
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Database setup
DB_PATH = "monibot.db"

def init_db():
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute("""
        CREATE TABLE IF NOT EXISTS agents (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            platform TEXT NOT NULL,
            specialty TEXT,
            status TEXT DEFAULT 'offline',
            current_task TEXT,
            progress INTEGER DEFAULT 0,
            budget_spent REAL DEFAULT 0,
            budget_limit REAL DEFAULT 100,
            last_seen TEXT,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
    """)
    c.execute("""
        CREATE TABLE IF NOT EXISTS projects (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            assigned_agent TEXT,
            progress INTEGER DEFAULT 0,
            deadline TEXT,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
    """)
    c.execute("""
        CREATE TABLE IF NOT EXISTS activities (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            agent_id TEXT,
            action TEXT NOT NULL,
            details TEXT,
            timestamp TEXT DEFAULT CURRENT_TIMESTAMP
        )
    """)
    
    # Seed demo data if empty
    c.execute("SELECT COUNT(*) FROM agents")
    if c.fetchone()[0] == 0:
        demo_agents = [
            ("agent-1", "Agent-Alpha", "openclaw", "Social Media & Telegram", "online", "Posting updates", 80, 15.00, 100, datetime.now().isoformat()),
            ("agent-2", "Agent-Beta", "nanobot", "Coding & Automation", "idle", None, 0, 0, 50, datetime.now().isoformat()),
            ("agent-3", "Agent-Gamma", "qwenpaw", "Research & Analysis", "offline", None, 0, 0, 75, None),
        ]
        c.executemany("""
            INSERT INTO agents (id, name, platform, specialty, status, current_task, progress, budget_spent, budget_limit, last_seen)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, demo_agents)
        
        demo_projects = [
            ("proj-1", "Website Redesign", "agent-1", 75, "2026-05-15"),
            ("proj-2", "API Integration", "agent-2", 40, "2026-05-20"),
        ]
        c.executemany("""
            INSERT INTO projects (id, name, assigned_agent, progress, deadline)
            VALUES (?, ?, ?, ?, ?)
        """, demo_projects)
        
        demo_activities = [
            ("agent-1", "status:working", "Posting to Twitter"),
            ("agent-2", "heartbeat:idle", "Task queue empty"),
            ("agent-1", "task:completed", "Reviewed social media metrics"),
        ]
        c.executemany("""
            INSERT INTO activities (agent_id, action, details, timestamp)
            VALUES (?, ?, ?, datetime('now', '-' || ? || ' minutes'))
        """, [(a[0], a[1], a[2], i*10) for i, a in enumerate(demo_activities)])
    
    conn.commit()
    conn.close()

init_db()

# Models
class Agent(BaseModel):
    id: str
    name: str
    platform: str
    specialty: Optional[str] = None
    status: str = "offline"
    current_task: Optional[str] = None
    progress: int = 0
    budget_spent: float = 0
    budget_limit: float = 100
    last_seen: Optional[str] = None

class Project(BaseModel):
    id: str
    name: str
    assigned_agent: Optional[str] = None
    progress: int = 0
    deadline: Optional[str] = None

class Heartbeat(BaseModel):
    agent_id: str
    status: str
    current_task: Optional[str] = None
    progress: Optional[int] = None
    budget_spent: Optional[float] = None

# Routes
@app.get("/")
async def root():
    return {"message": "Monibot API v0.1.0", "status": "running"}

@app.get("/health")
async def health():
    return {"status": "healthy"}

@app.get("/agents")
async def get_agents():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    c = conn.cursor()
    agents = [dict(row) for row in c.execute("SELECT * FROM agents")]
    conn.close()
    return {"agents": agents}

@app.get("/agents/{agent_id}")
async def get_agent(agent_id: str):
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    c = conn.cursor()
    agent = c.execute("SELECT * FROM agents WHERE id = ?", (agent_id,)).fetchone()
    conn.close()
    if not agent:
        raise HTTPException(status_code=404, message="Agent not found")
    return dict(agent)

@app.post("/agents/{agent_id}/heartbeat")
async def heartbeat(agent_id: str, data: Heartbeat):
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    now = datetime.now().isoformat()
    c.execute("""
        UPDATE agents SET
            status = ?,
            current_task = ?,
            progress = COALESCE(?, progress),
            budget_spent = COALESCE(?, budget_spent),
            last_seen = ?
        WHERE id = ?
    """, (data.status, data.current_task, data.progress, data.budget_spent, now, agent_id))
    
    if c.rowcount == 0:
        c.execute("INSERT INTO agents (id, status, current_task, progress, budget_spent, last_seen) VALUES (?, ?, ?, ?, ?, ?)",
                  (agent_id, data.status, data.current_task, data.progress or 0, data.budget_spent or 0, now))
    
    # Log activity
    c.execute("INSERT INTO activities (agent_id, action, details) VALUES (?, ?, ?)",
              (agent_id, f"heartbeat:{data.status}", data.current_task or ""))
    
    conn.commit()
    conn.close()
    return {"status": "ok"}

@app.get("/projects")
async def get_projects():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    c = conn.cursor()
    projects = [dict(row) for row in c.execute("SELECT * FROM projects")]
    conn.close()
    return {"projects": projects}

@app.post("/projects")
async def create_project(project: Project):
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute("""
        INSERT OR REPLACE INTO projects (id, name, assigned_agent, progress, deadline)
        VALUES (?, ?, ?, ?, ?)
    """, (project.id, project.name, project.assigned_agent, project.progress, project.deadline))
    conn.commit()
    conn.close()
    return {"status": "created"}

@app.get("/activities")
async def get_activities(limit: int = 20):
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    c = conn.cursor()
    activities = [dict(row) for row in c.execute(
        "SELECT * FROM activities ORDER BY timestamp DESC LIMIT ?", (limit,)
    )]
    conn.close()
    return {"activities": activities}

@app.get("/summary")
async def get_summary():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    c = conn.cursor()
    
    agents = [dict(row) for row in c.execute("SELECT * FROM agents")]
    projects = [dict(row) for row in c.execute("SELECT * FROM projects")]
    activities = [dict(row) for row in c.execute(
        "SELECT * FROM activities ORDER BY timestamp DESC LIMIT 10"
    )]
    conn.close()
    
    online = len([a for a in agents if a["status"] == "online"])
    
    return {
        "summary": {
            "total_agents": len(agents),
            "online_agents": online,
            "total_projects": len(projects),
            "active_projects": len([p for p in projects if p["progress"] < 100])
        },
        "agents": agents,
        "projects": projects,
        "recent_activities": activities
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
