"use client";

import { useState, useEffect } from "react";

interface Agent {
  id: string;
  name: string;
  platform: string;
  specialty: string;
  status: string;
  current_task: string;
  progress: number;
  budget_spent: number;
  budget_limit: number;
  last_seen: string;
}

interface Project {
  id: string;
  name: string;
  assigned_agent: string;
  progress: number;
  deadline: string;
}

interface Activity {
  id: number;
  agent_id: string;
  action: string;
  details: string;
  timestamp: string;
}

interface Summary {
  total_agents: number;
  online_agents: number;
  total_projects: number;
  active_projects: number;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    online: "bg-green-500",
    offline: "bg-gray-400",
    working: "bg-yellow-500",
    idle: "bg-blue-500",
  };
  return (
    <span className={`inline-block w-3 h-3 rounded-full ${colors[status] || "bg-gray-400"}`} />
  );
}

function timeAgo(timestamp: string): string {
  if (!timestamp) return "never";
  const seconds = Math.floor((Date.now() - new Date(timestamp).getTime()) / 1000);
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  return `${hours}h ago`;
}

function ProgressBar({ progress }: { progress: number }) {
  return (
    <div className="w-full bg-gray-200 rounded-full h-2">
      <div
        className="bg-blue-600 h-2 rounded-full transition-all"
        style={{ width: `${Math.min(progress, 100)}%` }}
      />
    </div>
  );
}

export default function Dashboard() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function fetchData() {
    try {
      const res = await fetch(`${API_URL}/summary`);
      if (!res.ok) throw new Error("API error");
      const data = await res.json();
      setAgents(data.agents || []);
      setProjects(data.projects || []);
      setActivities(data.recent_activities || []);
      setSummary(data.summary || null);
      setError(null);
    } catch (err) {
      setError(`Cannot connect to API at ${API_URL}. Make sure backend is running: uvicorn main:app --host 0.0.0.0 --port 8000`);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 10000); // Refresh every 10s
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="text-4xl mb-4">🤖</div>
          <div className="text-gray-600">Loading Monibot...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center p-8 bg-white rounded-lg shadow">
          <div className="text-4xl mb-4">⚠️</div>
          <div className="text-red-600">{error}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">🏢 AI Team</h1>
            <p className="text-gray-600">Monibot Dashboard</p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-blue-600">
              {summary?.online_agents || 0}/{summary?.total_agents || 0} Online
            </div>
            <div className="text-sm text-gray-500">Agents</div>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-lg shadow p-4">
            <div className="text-2xl font-bold text-gray-900">{summary?.total_agents || 0}</div>
            <div className="text-sm text-gray-600">Total Agents</div>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <div className="text-2xl font-bold text-green-600">{summary?.online_agents || 0}</div>
            <div className="text-sm text-gray-600">Online</div>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <div className="text-2xl font-bold text-purple-600">{summary?.total_projects || 0}</div>
            <div className="text-sm text-gray-600">Projects</div>
          </div>
          <div className="bg-white rounded-lg shadow p-4">
            <div className="text-2xl font-bold text-orange-600">{summary?.active_projects || 0}</div>
            <div className="text-sm text-gray-600">Active</div>
          </div>
        </div>

        {/* Team Status */}
        <div className="bg-white rounded-lg shadow mb-8">
          <div className="p-4 border-b">
            <h2 className="text-xl font-semibold">👥 Team Status</h2>
          </div>
          <div className="p-4 space-y-4">
            {agents.length === 0 && (
              <div className="text-gray-500 text-center py-8">No agents configured yet.</div>
            )}
            {agents.map((agent) => (
              <div key={agent.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-4">
                  <StatusBadge status={agent.status} />
                  <div>
                    <div className="font-medium text-gray-900">
                      {agent.name} <span className="text-gray-500 text-sm">({agent.platform})</span>
                    </div>
                    <div className="text-sm text-gray-600">
                      {agent.specialty || "No specialty"}
                    </div>
                    <div className="text-sm text-gray-500 mt-1">
                      Task: {agent.current_task || "No task"}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-medium text-gray-700">
                    {agent.progress || 0}%
                  </div>
                  <ProgressBar progress={agent.progress || 0} />
                  <div className="text-xs text-gray-500 mt-1">
                    ${agent.budget_spent?.toFixed(2) || "0.00"} / ${agent.budget_limit || "100"}
                  </div>
                  <div className="text-xs text-gray-400 mt-1">
                    {timeAgo(agent.last_seen)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Projects */}
        <div className="bg-white rounded-lg shadow mb-8">
          <div className="p-4 border-b">
            <h2 className="text-xl font-semibold">📋 Active Projects</h2>
          </div>
          <div className="p-4">
            {projects.length === 0 && (
              <div className="text-gray-500 text-center py-8">No projects yet.</div>
            )}
            {projects.map((project) => (
              <div key={project.id} className="mb-4 last:mb-0">
                <div className="flex items-center justify-between mb-2">
                  <div className="font-medium">{project.name}</div>
                  <div className="text-sm text-gray-500">
                    Due: {project.deadline || "No deadline"}
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <ProgressBar progress={project.progress || 0} />
                  </div>
                  <div className="text-sm font-medium w-12 text-right">
                    {project.progress || 0}%
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Activity Log */}
        <div className="bg-white rounded-lg shadow">
          <div className="p-4 border-b">
            <h2 className="text-xl font-semibold">📜 Activity Log</h2>
          </div>
          <div className="p-4">
            {activities.length === 0 && (
              <div className="text-gray-500 text-center py-8">No activities yet.</div>
            )}
            <div className="space-y-2">
              {activities.map((activity) => (
                <div key={activity.id} className="text-sm border-b border-gray-100 pb-2">
                  <span className="text-gray-500">{timeAgo(activity.timestamp)}</span>
                  {" — "}
                  <span className="font-medium">{activity.agent_id}</span>
                  {": "}
                  <span>{activity.action}</span>
                  {activity.details && <span className="text-gray-600"> — {activity.details}</span>}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="text-center text-gray-400 text-sm mt-8">
          Monibot v0.1.0 | AI Team Monitoring Dashboard
        </div>
      </div>
    </div>
  );
}
