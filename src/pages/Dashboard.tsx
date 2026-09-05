import { useNavigate } from "react-router-dom";
import {
  AlertTriangle, ArrowRight, TrendingUp, Clock, CheckCircle2,
  XCircle, FileText, Landmark, Calendar, BarChart3, ShieldCheck,
  FileWarning, Zap, ChevronRight, AlertCircle
} from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import {
  DEMO_METRICS, DEMO_APPROVALS, DEMO_COMPLIANCE,
  APPROVAL_STATUS_DATA, DEMO_APPLICATIONS, DEMO_DOCUMENTS
} from "../data/demo";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid } from "recharts";
import { RiskBadge, ApplicationStatusBadge } from "../components/StatusBadge";

const PROCESSING_TREND = [
  { month: "Oct", approvals: 2 }, { month: "Nov", approvals: 3 },
  { month: "Dec", approvals: 1 }, { month: "Jan", approvals: 4 },
  { month: "Feb", approvals: 3 }, { month: "Mar", approvals: 5 },
];

const PRIORITY_ACTIONS = [
  {
    priority: "HIGH", priorityColor: "bg-red-600",
    name: "E-Waste Annual Return",
    detail: "OVERDUE — immediate action required",
    action: "Fix Now", route: "/compliance",
    icon: XCircle, iconColor: "text-red-600",
    bg: "border-l-red-500 bg-red-50/50",
  },
  {
    priority: "HIGH", priorityColor: "bg-red-600",
    name: "Consent to Establish (CTE)",
    detail: "2 mandatory documents missing — Readiness 74%",
    action: "Fix Requirements", route: "/readiness/app-002",
    icon: FileWarning, iconColor: "text-red-600",
    bg: "border-l-red-500 bg-red-50/50",
  },
  {
    priority: "MEDIUM", priorityColor: "bg-amber-500",
    name: "Factory License — Query Raised",
    detail: "Government query response due Mar 15, 2025",
    action: "View Query", route: "/applications",
    icon: AlertTriangle, iconColor: "text-amber-600",
    bg: "border-l-amber-500 bg-amber-50/50",
  },
  {
    priority: "MEDIUM", priorityColor: "bg-amber-500",
    name: "IEC Registration",
    detail: "Readiness: 88% — Ready with review",
    action: "Get Approval", route: "/readiness/app-006",
    icon: ShieldCheck, iconColor: "text-amber-600",
    bg: "border-l-amber-500 bg-amber-50/50",
  },
  {
    priority: "UPCOMING", priorityColor: "bg-blue-500",
    name: "GST Monthly Return (GSTR-1)",
    detail: "Due Apr 11, 2025 — 10 days remaining",
    action: "View", route: "/compliance",
    icon: Calendar, iconColor: "text-blue-600",
    bg: "border-l-blue-400 bg-blue-50/30",
  },
  {
    priority: "UPCOMING", priorityColor: "bg-blue-500",
    name: "Fire Safety NOC",
    detail: "Expiring May 15, 2025 — 18 days remaining",
    action: "Renew", route: "/documents",
    icon: Clock, iconColor: "text-blue-600",
    bg: "border-l-blue-400 bg-blue-50/30",
  },
];

function StatCard({ label, value, sub, color, icon: Icon, onClick }: {
  label: string; value: string | number; sub?: string; color: string; icon: React.ElementType; onClick?: () => void;
}) {
  return (
    <button onClick={onClick}
      className="bg-white rounded-xl border border-[var(--border)] p-4 text-left hover:shadow-md transition-all group w-full">
      <div className="flex items-center justify-between mb-3">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${color}18` }}>
          <Icon size={16} style={{ color }} />
        </div>
        {onClick && <ChevronRight size={13} className="text-[var(--muted-foreground)] group-hover:text-[var(--primary)] transition-colors" />}
      </div>
      <div className="text-2xl font-display font-bold text-[var(--foreground)]">{value}</div>
      <div className="text-xs font-medium text-[var(--muted-foreground)] mt-0.5">{label}</div>
      {sub && <div className="text-xs text-[var(--muted-foreground)] mt-0.5">{sub}</div>}
    </button>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const m = DEMO_METRICS;

  const missingDocs = DEMO_DOCUMENTS.filter((d) => d.status === "EXPIRING" || d.status === "EXPIRED").length + 3;
  const healthColor = m.complianceHealth >= 80 ? "#16A34A" : m.complianceHealth >= 60 ? "#D97706" : "#DC2626";

  return (
    <div className="p-5 max-w-7xl mx-auto space-y-5">

      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="font-display text-xl font-bold text-[var(--foreground)]">
            Regulatory Command Center
          </h1>
          <p className="text-sm text-[var(--muted-foreground)] mt-0.5">
            {user?.name} · ABC Electronics Pvt Ltd · Tamil Nadu · Electronics Manufacturing
          </p>
        </div>
        <button onClick={() => navigate("/roadmap")}
          className="hidden sm:flex items-center gap-2 px-4 py-2 bg-[var(--primary)] text-white text-sm font-semibold rounded-lg hover:opacity-90 transition-opacity">
          <TrendingUp size={14} /> View Roadmap
        </button>
      </div>

      {/* Critical Alert Banner */}
      <div className="flex items-center gap-3 px-4 py-3 bg-red-600 rounded-xl text-white">
        <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center shrink-0">
          <AlertTriangle size={14} className="text-white" />
        </div>
        <div className="flex-1">
          <span className="text-sm font-bold">2 High-Risk Actions Require Immediate Attention</span>
          <span className="text-xs text-red-200 ml-2">E-Waste Annual Return is overdue · Factory License query due in 4 days</span>
        </div>
        <button onClick={() => navigate("/compliance")}
          className="text-xs font-bold text-white/90 hover:text-white whitespace-nowrap flex items-center gap-1">
          Take Action <ArrowRight size={12} />
        </button>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        {/* Compliance Health — full-width on first cell, 2 cols */}
        <div className="col-span-2 bg-white rounded-xl border border-[var(--border)] p-4 flex items-center gap-4">
          <div className="relative w-16 h-16 shrink-0">
            <svg viewBox="0 0 36 36" className="w-16 h-16 -rotate-90">
              <circle cx="18" cy="18" r="15.9" fill="none" stroke="#EEF2FF" strokeWidth="3.5" />
              <circle cx="18" cy="18" r="15.9" fill="none" stroke={healthColor} strokeWidth="3.5"
                strokeDasharray={`${m.complianceHealth} ${100 - m.complianceHealth}`} strokeLinecap="round" />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-base font-display font-bold" style={{ color: healthColor }}>{m.complianceHealth}</span>
            </div>
          </div>
          <div>
            <p className="text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider">Compliance Health</p>
            <p className="text-sm font-medium text-[var(--foreground)] mt-0.5">Attention Required</p>
            <p className="text-xs text-[var(--muted-foreground)]">1 overdue · 2 due soon</p>
          </div>
        </div>

        <StatCard label="Potential Approvals" value={m.potentialApprovals} color="#1B4FD8" icon={FileText} onClick={() => navigate("/approvals")} />
        <StatCard label="Ready to Apply" value={m.readyToApply} color="#16A34A" icon={CheckCircle2} onClick={() => navigate("/readiness/app-001")} />
        <StatCard label="Pending Applications" value={m.pendingApplications} color="#D97706" icon={Clock} onClick={() => navigate("/applications")} />
        <StatCard label="Missing Documents" value={missingDocs} color="#DC2626" icon={FileWarning} onClick={() => navigate("/documents")} />
        <StatCard label="Upcoming Deadlines" value={m.upcomingDeadlines} color="#7C3AED" icon={Calendar} onClick={() => navigate("/compliance")} />
        <StatCard label="High-Risk Actions" value={m.highRiskActions} color="#DC2626" icon={XCircle} onClick={() => navigate("/compliance")} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        {/* Priority Action Center */}
        <div className="lg:col-span-3 bg-white rounded-xl border border-[var(--border)] overflow-hidden">
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-[var(--border)] bg-[var(--background)]">
            <div className="flex items-center gap-2">
              <Zap size={15} className="text-[var(--primary)]" />
              <h2 className="font-display font-semibold text-sm text-[var(--foreground)]">Priority Action Center</h2>
            </div>
            <span className="text-xs text-[var(--muted-foreground)]">{PRIORITY_ACTIONS.length} actions</span>
          </div>
          <div className="divide-y divide-[var(--border)]">
            {PRIORITY_ACTIONS.map((action, i) => (
              <div key={i} className={`flex items-center gap-3 px-5 py-3 border-l-3 ${action.bg} border-l-4`}>
                <action.icon size={16} className={`${action.iconColor} shrink-0`} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded text-white ${action.priorityColor}`}>
                      {action.priority}
                    </span>
                    <p className="text-sm font-medium text-[var(--foreground)] truncate">{action.name}</p>
                  </div>
                  <p className="text-xs text-[var(--muted-foreground)] truncate">{action.detail}</p>
                </div>
                <button onClick={() => navigate(action.route)}
                  className="text-xs font-bold text-[var(--primary)] hover:underline shrink-0 whitespace-nowrap px-3 py-1.5 bg-[var(--secondary)] rounded-lg hover:bg-[var(--primary)] hover:text-white transition-colors">
                  {action.action}
                </button>
              </div>
            ))}
          </div>
          <div className="px-5 py-3 border-t border-[var(--border)] bg-[var(--background)]">
            <button onClick={() => navigate("/approvals")} className="text-xs font-semibold text-[var(--primary)] hover:underline flex items-center gap-1">
              View All Approvals <ArrowRight size={11} />
            </button>
          </div>
        </div>

        {/* Right column — charts */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-xl border border-[var(--border)] p-4">
            <h3 className="font-display font-semibold text-xs text-[var(--foreground)] mb-3 flex items-center gap-2 uppercase tracking-wider text-[var(--muted-foreground)]">
              Approval Status
            </h3>
            <div className="flex items-center gap-4">
              <ResponsiveContainer width={90} height={90}>
                <PieChart>
                  <Pie data={APPROVAL_STATUS_DATA} cx="50%" cy="50%" innerRadius={25} outerRadius={40} dataKey="value">
                    {APPROVAL_STATUS_DATA.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-1.5">
                {APPROVAL_STATUS_DATA.map((d) => (
                  <div key={d.name} className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-sm shrink-0" style={{ backgroundColor: d.color }} />
                    <span className="text-xs text-[var(--muted-foreground)]">{d.name}</span>
                    <span className="text-xs font-bold text-[var(--foreground)] ml-auto">{d.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-[var(--border)] p-4">
            <h3 className="text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider mb-3">
              Approvals Progress (6M)
            </h3>
            <ResponsiveContainer width="100%" height={80}>
              <LineChart data={PROCESSING_TREND} margin={{ top: 0, right: 0, left: -30, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EEF2FF" />
                <XAxis dataKey="month" tick={{ fontSize: 9 }} />
                <YAxis tick={{ fontSize: 9 }} />
                <Tooltip />
                <Line type="monotone" dataKey="approvals" stroke="#1B4FD8" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white rounded-xl border border-[var(--border)] p-4">
            <h3 className="text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider mb-3">
              Regulatory Workflow
            </h3>
            <div className="space-y-2">
              {[
                { label: "Business Profile", done: true },
                { label: "Regulatory Roadmap", done: true },
                { label: "Document Upload", done: true },
                { label: "Readiness Check", done: false, active: true },
                { label: "Get Approval", done: false },
                { label: "Application Tracking", done: true },
                { label: "Continuous Compliance", done: false },
              ].map((step) => (
                <div key={step.label} className="flex items-center gap-2">
                  <div className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${step.done ? "bg-green-600" : step.active ? "bg-[var(--primary)]" : "bg-[var(--muted)]"}`}>
                    {step.done && <CheckCircle2 size={10} className="text-white" />}
                    {step.active && <div className="w-2 h-2 rounded-full bg-white" />}
                  </div>
                  <span className={`text-xs ${step.done ? "text-green-700 line-through" : step.active ? "text-[var(--primary)] font-semibold" : "text-[var(--muted-foreground)]"}`}>
                    {step.label}
                  </span>
                  {step.active && <span className="text-[10px] font-bold text-[var(--primary)] bg-blue-50 px-1.5 rounded">NOW</span>}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Active applications */}
        <div className="bg-white rounded-xl border border-[var(--border)] overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3.5 border-b border-[var(--border)]">
            <h2 className="font-display font-semibold text-sm text-[var(--foreground)]">Active Applications</h2>
            <button onClick={() => navigate("/applications")} className="text-xs text-[var(--primary)] font-medium hover:underline">View All</button>
          </div>
          {DEMO_APPLICATIONS.map((app) => (
            <div key={app.id} className="flex items-center gap-3 px-4 py-3 border-b border-[var(--border)] last:border-0 hover:bg-[var(--background)] cursor-pointer transition-colors"
              onClick={() => navigate("/applications")}>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-[var(--foreground)] truncate">{app.approvalName}</p>
                <p className="text-xs font-mono text-[var(--muted-foreground)] truncate">{app.referenceId || "No ref ID"}</p>
              </div>
              <div className="flex flex-col items-end gap-1">
                <ApplicationStatusBadge status={app.currentStatus} />
                <RiskBadge level={app.riskLevel} />
              </div>
            </div>
          ))}
        </div>

        {/* Upcoming deadlines */}
        <div className="bg-white rounded-xl border border-[var(--border)] overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3.5 border-b border-[var(--border)]">
            <h2 className="font-display font-semibold text-sm text-[var(--foreground)]">Upcoming Deadlines</h2>
            <button onClick={() => navigate("/compliance")} className="text-xs text-[var(--primary)] font-medium hover:underline">Calendar</button>
          </div>
          {DEMO_COMPLIANCE.filter((c) => c.status !== "COMPLIANT").slice(0, 5).map((c) => (
            <div key={c.id} className="flex items-center gap-3 px-4 py-3 border-b border-[var(--border)] last:border-0">
              <div className={`w-2 h-2 rounded-full shrink-0 ${c.status === "OVERDUE" ? "bg-red-600" : c.status === "DUE_SOON" ? "bg-amber-500" : "bg-gray-300"}`} />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-[var(--foreground)] truncate">{c.name}</p>
                <p className="text-xs text-[var(--muted-foreground)]">{c.category} · {c.nextDueDate}</p>
              </div>
              <span className={`text-xs font-bold px-1.5 py-0.5 rounded shrink-0 ${c.status === "OVERDUE" ? "text-red-700 bg-red-50" : "text-amber-700 bg-amber-50"}`}>
                {c.status === "OVERDUE" ? "OVERDUE" : "SOON"}
              </span>
            </div>
          ))}
        </div>

        {/* Readiness snapshot */}
        <div className="bg-white rounded-xl border border-[var(--border)] overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3.5 border-b border-[var(--border)]">
            <h2 className="font-display font-semibold text-sm text-[var(--foreground)]">Readiness Snapshot</h2>
            <button onClick={() => navigate("/approvals")} className="text-xs text-[var(--primary)] font-medium hover:underline">All Approvals</button>
          </div>
          {DEMO_APPROVALS.slice(0, 5).map((a) => (
            <button key={a.id} onClick={() => navigate(`/readiness/${a.id}`)}
              className="w-full flex items-center gap-3 px-4 py-3 border-b border-[var(--border)] last:border-0 hover:bg-[var(--background)] transition-colors text-left">
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-[var(--foreground)] truncate">{a.name}</p>
                <div className="flex items-center gap-2 mt-1">
                  <div className="flex-1 h-1 bg-[var(--muted)] rounded-full overflow-hidden">
                    <div className="h-full rounded-full" style={{
                      width: `${a.readinessScore}%`,
                      backgroundColor: a.readinessScore >= 80 ? "#16A34A" : a.readinessScore >= 60 ? "#D97706" : "#DC2626"
                    }} />
                  </div>
                  <span className="text-xs font-mono font-bold shrink-0" style={{
                    color: a.readinessScore >= 80 ? "#16A34A" : a.readinessScore >= 60 ? "#D97706" : "#DC2626"
                  }}>{a.readinessScore}%</span>
                </div>
              </div>
              {a.readinessScore >= 80 ? (
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-green-50 text-green-700 shrink-0">APPLY</span>
              ) : (
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 shrink-0">FIX</span>
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-2 py-2 border-t border-[var(--border)]">
        <AlertCircle size={12} className="text-[var(--muted-foreground)]" />
        <p className="text-xs text-[var(--muted-foreground)]">
          NIECP-AI provides informational and decision-support assistance only. All regulatory decisions remain with the relevant government authority. Data labelled DEMO is indicative.
        </p>
      </div>
    </div>
  );
}
