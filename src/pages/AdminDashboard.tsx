import { useNavigate } from "react-router-dom";
import {
  BarChart3, Users, ShieldCheck, Landmark, Globe, FileText,
  Database, AlertTriangle, TrendingUp, Activity
} from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import NSWSIntegrationStatus from "../components/NSWSIntegrationStatus";

const APPROVAL_ACTIVITY = [
  { week: "W1", submitted: 12, approved: 8, rejected: 2 },
  { week: "W2", submitted: 18, approved: 11, rejected: 3 },
  { week: "W3", submitted: 15, approved: 13, rejected: 1 },
  { week: "W4", submitted: 21, approved: 16, rejected: 3 },
];

const DEPT_PERFORMANCE = [
  { dept: "Labour", avg: 34 },
  { dept: "TNPCB", avg: 67 },
  { dept: "DGFT", avg: 12 },
  { dept: "CBIC", avg: 5 },
  { dept: "MCA", avg: 8 },
];

const ADMIN_MODULES = [
  { icon: ShieldCheck, label: "Approvals", count: 8, status: "Manage approval rules and datasets", route: "/approvals", color: "#1B4FD8" },
  { icon: FileText, label: "Compliance Rules", count: 8, status: "Active compliance requirements", route: "/compliance", color: "#7C3AED" },
  { icon: Landmark, label: "Government Schemes", count: 4, status: "Scheme matching rules", route: "/schemes", color: "#16A34A" },
  { icon: Globe, label: "Government Portals", count: 7, status: "Portal verification & registry", route: "/schemes", color: "#0EA5E9" },
  { icon: Users, label: "Users", count: 3, status: "Active accounts", route: "/settings", color: "#D97706" },
  { icon: Database, label: "Audit Logs", count: 142, status: "Log entries today", route: "/settings", color: "#6B7280" },
];

const RECENT_AUDIT = [
  { time: "09:14", user: "owner@abcelectronics.in", action: "REGULATORY_ANALYSIS_GENERATED", target: "ABC Electronics Pvt Ltd" },
  { time: "09:22", user: "owner@abcelectronics.in", action: "DOCUMENT_UPLOADED", target: "Factory Layout Plan" },
  { time: "09:45", user: "admin@niecp.ai", action: "PORTAL_VERIFIED", target: "TN Labour Portal" },
  { time: "10:03", user: "owner@abcelectronics.in", action: "READINESS_CALCULATED", target: "Factory License — 91%" },
  { time: "10:15", user: "officer@tnlabour.gov.in", action: "USER_LOGIN", target: "GOVERNMENT_OFFICER role" },
  { time: "10:28", user: "admin@niecp.ai", action: "APPROVAL_RULE_UPDATED", target: "Factory License — Tamil Nadu" },
];

const PORTAL_REGISTRY = [
  { name: "TN Labour Portal", mode: "REDIRECT", status: "VERIFIED", lastVerified: "2025-03-01" },
  { name: "TNPCB Online", mode: "REDIRECT", status: "VERIFIED", lastVerified: "2025-02-15" },
  { name: "NSWS", mode: "REDIRECT", status: "VERIFIED", lastVerified: "2025-02-28" },
  { name: "GST Portal", mode: "REDIRECT", status: "VERIFIED", lastVerified: "2025-03-01" },
  { name: "DGFT Portal", mode: "REDIRECT", status: "VERIFIED", lastVerified: "2025-02-20" },
  { name: "ESIC Portal", mode: "REDIRECT", status: "VERIFIED", lastVerified: "2025-01-10" },
  { name: "Udyam Portal", mode: "REDIRECT", status: "VERIFIED", lastVerified: "2025-03-01" },
];

export default function AdminDashboard() {
  const navigate = useNavigate();

  return (
    <div className="p-5 max-w-7xl mx-auto space-y-5">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="font-display text-xl font-bold text-[var(--foreground)]">Admin Dashboard</h1>
          <p className="text-sm text-[var(--muted-foreground)] mt-0.5">Platform management · NIECP-AI · Tamil Nadu MVP</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono px-2 py-1 bg-purple-50 text-purple-700 border border-purple-200 rounded">ADMIN ROLE</span>
          <span className="text-xs font-mono px-2 py-1 bg-amber-50 text-amber-700 border border-amber-200 rounded">DEMO MODE</span>
        </div>
      </div>

      {/* System metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Total Users", value: 3, icon: Users, color: "#1B4FD8" },
          { label: "Approval Rules", value: 8, icon: ShieldCheck, color: "#16A34A" },
          { label: "Portal Records", value: 7, icon: Globe, color: "#0EA5E9" },
          { label: "Audit Events Today", value: 24, icon: Activity, color: "#7C3AED" },
        ].map((m) => (
          <div key={m.label} className="bg-white rounded-xl border border-[var(--border)] p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${m.color}18` }}>
                <m.icon size={15} style={{ color: m.color }} />
              </div>
            </div>
            <div className="text-2xl font-display font-bold text-[var(--foreground)]">{m.value}</div>
            <div className="text-xs text-[var(--muted-foreground)]">{m.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Module management */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-[var(--border)]">
          <div className="px-5 py-3.5 border-b border-[var(--border)]">
            <h2 className="font-display font-semibold text-sm text-[var(--foreground)]">Regulatory Data Management</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 p-4">
            {ADMIN_MODULES.map((mod) => (
              <button key={mod.label} onClick={() => navigate(mod.route)}
                className="flex flex-col gap-3 p-4 rounded-xl border border-[var(--border)] hover:border-[var(--primary)] hover:shadow-sm transition-all text-left group">
                <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${mod.color}18` }}>
                  <mod.icon size={16} style={{ color: mod.color }} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-display font-semibold text-sm text-[var(--foreground)]">{mod.label}</span>
                    <span className="text-xs font-bold text-[var(--primary)]">{mod.count}</span>
                  </div>
                  <p className="text-xs text-[var(--muted-foreground)] mt-0.5">{mod.status}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Approval activity chart */}
        <div className="bg-white rounded-xl border border-[var(--border)] p-5">
          <h2 className="font-display font-semibold text-sm text-[var(--foreground)] mb-4 flex items-center gap-2">
            <TrendingUp size={14} className="text-[var(--primary)]" /> Weekly Activity
          </h2>
          <ResponsiveContainer width="100%" height={150}>
            <BarChart data={APPROVAL_ACTIVITY} margin={{ top: 0, right: 0, left: -25, bottom: 0 }}>
              <XAxis dataKey="week" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip />
              <Bar dataKey="submitted" fill="#1B4FD8" radius={[2, 2, 0, 0]} />
              <Bar dataKey="approved" fill="#16A34A" radius={[2, 2, 0, 0]} />
              <Bar dataKey="rejected" fill="#DC2626" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
          <div className="flex gap-3 mt-2">
            {[{ color: "#1B4FD8", label: "Submitted" }, { color: "#16A34A", label: "Approved" }, { color: "#DC2626", label: "Rejected" }].map((d) => (
              <div key={d.label} className="flex items-center gap-1">
                <div className="w-2 h-2 rounded-sm" style={{ backgroundColor: d.color }} />
                <span className="text-xs text-[var(--muted-foreground)]">{d.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Portal Registry */}
        <div className="bg-white rounded-xl border border-[var(--border)]">
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-[var(--border)]">
            <h2 className="font-display font-semibold text-sm text-[var(--foreground)]">Government Portal Registry</h2>
            <span className="text-xs text-[var(--muted-foreground)]">Integration Mode</span>
          </div>
          <div className="divide-y divide-[var(--border)]">
            {PORTAL_REGISTRY.map((p) => (
              <div key={p.name} className="flex items-center gap-3 px-5 py-3">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[var(--foreground)]">{p.name}</p>
                  <p className="text-xs text-[var(--muted-foreground)]">Last verified: {p.lastVerified}</p>
                </div>
                <span className="text-xs font-mono px-2 py-0.5 bg-[var(--muted)] text-[var(--muted-foreground)] rounded">{p.mode}</span>
                <span className={`text-xs font-medium px-2 py-0.5 border rounded ${p.status === "VERIFIED" ? "text-green-700 bg-green-50 border-green-200" : "text-amber-700 bg-amber-50 border-amber-200"}`}>
                  {p.status === "VERIFIED" ? "✓ Verified" : "⚠ Pending"}
                </span>
                <button className="text-xs text-[var(--primary)] hover:underline font-medium">Edit</button>
              </div>
            ))}
          </div>
        </div>

        {/* Audit log */}
        <div className="bg-white rounded-xl border border-[var(--border)]">
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-[var(--border)]">
            <h2 className="font-display font-semibold text-sm text-[var(--foreground)]">Recent Audit Log</h2>
            <span className="text-xs text-[var(--muted-foreground)]">Today</span>
          </div>
          <div className="divide-y divide-[var(--border)]">
            {RECENT_AUDIT.map((entry, i) => (
              <div key={i} className="flex items-start gap-3 px-5 py-3">
                <span className="text-xs font-mono text-[var(--muted-foreground)] shrink-0 mt-0.5">{entry.time}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-mono font-medium text-[var(--primary)] truncate">{entry.action}</p>
                  <p className="text-xs text-[var(--muted-foreground)] truncate">{entry.user} · {entry.target}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* NSWS / API Setu Integration Status — Section 12 */}
      <NSWSIntegrationStatus variant="admin" showRefresh />

      {/* Dept processing */}
      <div className="bg-white rounded-xl border border-[var(--border)] p-5">
        <h2 className="font-display font-semibold text-sm text-[var(--foreground)] mb-4">Average Processing Time by Department (Days) — Prototype Data</h2>
        <div className="flex items-center gap-2 mb-3 p-2 bg-amber-50 border border-amber-200 rounded-lg">
          <AlertTriangle size={12} className="text-amber-600" />
          <p className="text-xs text-amber-700">Synthetic/prototype data — not official government statistics.</p>
        </div>
        <ResponsiveContainer width="100%" height={120}>
          <BarChart data={DEPT_PERFORMANCE} layout="vertical" margin={{ top: 0, right: 20, left: 20, bottom: 0 }}>
            <XAxis type="number" tick={{ fontSize: 10 }} />
            <YAxis type="category" dataKey="dept" tick={{ fontSize: 10 }} width={50} />
            <Tooltip />
            <Bar dataKey="avg" fill="#1B4FD8" radius={[0, 3, 3, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
