import { useState } from "react";
import { AlertTriangle, Clock, CheckCircle2, XCircle, MessageSquare, BarChart3, TrendingUp } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid } from "recharts";
import { ApplicationStatusBadge, RiskBadge } from "../components/StatusBadge";
import type { ApplicationStatus } from "../types";

const DEMO_QUEUE = [
  { id: "TN-LABOUR-2025-FAC-089234", name: "Factory License", applicant: "ABC Electronics Pvt Ltd", submitted: "2025-02-15", status: "UNDER_REVIEW" as ApplicationStatus, risk: "MEDIUM" as const, daysElapsed: 32, slaDays: 45, queries: 1 },
  { id: "TN-LABOUR-2025-FAC-089190", name: "Factory License", applicant: "Chennai Textiles Ltd", submitted: "2025-02-01", status: "QUERY_RAISED" as ApplicationStatus, risk: "HIGH" as const, daysElapsed: 47, slaDays: 45, queries: 2 },
  { id: "TN-LABOUR-2025-FAC-089156", name: "Shops & Estab. Cert.", applicant: "Coimbatore Retail Co", submitted: "2025-02-20", status: "ACKNOWLEDGED" as ApplicationStatus, risk: "LOW" as const, daysElapsed: 15, slaDays: 30, queries: 0 },
  { id: "TN-LABOUR-2025-FAC-089100", name: "Contract Labour Reg.", applicant: "Madurai Infra Ltd", submitted: "2025-01-18", status: "APPROVED" as ApplicationStatus, risk: "LOW" as const, daysElapsed: 21, slaDays: 30, queries: 0 },
  { id: "TN-LABOUR-2025-FAC-089050", name: "Factory License", applicant: "Trichy Manufacturing", submitted: "2025-01-10", status: "REJECTED" as ApplicationStatus, risk: "HIGH" as const, daysElapsed: 38, slaDays: 45, queries: 3 },
];

const WORKLOAD_DATA = [
  { week: "W1", received: 8, processed: 5 },
  { week: "W2", received: 11, processed: 9 },
  { week: "W3", received: 7, processed: 10 },
  { week: "W4", received: 14, processed: 11 },
];

const BOTTLENECK_DATA = [
  { cause: "Document Verification", count: 12 },
  { cause: "Dept Workload", count: 8 },
  { cause: "Applicant Response", count: 6 },
  { cause: "Inspection Scheduling", count: 4 },
  { cause: "Inter-dept Dependency", count: 3 },
];

export default function OfficerDashboard() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = DEMO_QUEUE.find((a) => a.id === selectedId);

  const metrics = [
    { label: "Received", value: DEMO_QUEUE.length, color: "#1B4FD8", icon: BarChart3 },
    { label: "Pending", value: DEMO_QUEUE.filter((a) => !["APPROVED", "REJECTED"].includes(a.status)).length, color: "#D97706", icon: Clock },
    { label: "Queries Raised", value: DEMO_QUEUE.filter((a) => a.queries > 0).length, color: "#7C3AED", icon: MessageSquare },
    { label: "SLA Breached", value: DEMO_QUEUE.filter((a) => a.daysElapsed > a.slaDays).length, color: "#DC2626", icon: AlertTriangle },
    { label: "Approved", value: DEMO_QUEUE.filter((a) => a.status === "APPROVED").length, color: "#16A34A", icon: CheckCircle2 },
    { label: "Rejected", value: DEMO_QUEUE.filter((a) => a.status === "REJECTED").length, color: "#6B7280", icon: XCircle },
  ];

  return (
    <div className="p-5 max-w-7xl mx-auto space-y-5">
      {/* Header + disclaimer */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="font-display text-xl font-bold text-[var(--foreground)]">Officer Dashboard</h1>
          <p className="text-sm text-[var(--muted-foreground)]">Tamil Nadu Labour Department · Demo Workflow</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono px-2 py-1 bg-orange-50 text-orange-700 border border-orange-200 rounded font-bold">DEMO / INTERNAL PROTOTYPE</span>
        </div>
      </div>

      <div className="p-3 bg-orange-50 border border-orange-200 rounded-xl flex items-start gap-2">
        <AlertTriangle size={13} className="text-orange-600 mt-0.5 shrink-0" />
        <p className="text-xs text-orange-700">
          This officer workflow is a <strong>prototype demonstration only</strong>. It does not represent any real government system, actual applications, or official government data.
          All application records shown are synthetic demo data.
        </p>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
        {metrics.map((m) => (
          <div key={m.label} className="bg-white rounded-xl border border-[var(--border)] p-3 text-center">
            <div className="text-2xl font-display font-bold" style={{ color: m.color }}>{m.value}</div>
            <div className="text-xs text-[var(--muted-foreground)] mt-0.5">{m.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        {/* Application queue */}
        <div className="lg:col-span-3 bg-white rounded-xl border border-[var(--border)]">
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-[var(--border)]">
            <h2 className="font-display font-semibold text-sm text-[var(--foreground)]">Application Queue</h2>
            <span className="text-xs text-[var(--muted-foreground)]">Synthetic demo data</span>
          </div>
          <div className="divide-y divide-[var(--border)]">
            {DEMO_QUEUE.map((app) => {
              const slaBreached = app.daysElapsed > app.slaDays;
              return (
                <button key={app.id} onClick={() => setSelectedId(selectedId === app.id ? null : app.id)}
                  className={`w-full flex items-start gap-3 px-5 py-3.5 text-left hover:bg-[var(--background)] transition-colors ${selectedId === app.id ? "bg-[var(--secondary)] border-l-4 border-l-[var(--primary)]" : ""}`}>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="text-sm font-medium text-[var(--foreground)] truncate">{app.name}</p>
                      {slaBreached && <span className="text-[10px] font-bold text-red-700 bg-red-50 px-1.5 py-0.5 rounded border border-red-200 shrink-0">SLA BREACHED</span>}
                    </div>
                    <p className="text-xs text-[var(--muted-foreground)] truncate">{app.applicant}</p>
                    <p className="text-xs font-mono text-[var(--muted-foreground)] truncate">{app.id}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <ApplicationStatusBadge status={app.status} />
                    <RiskBadge level={app.risk} />
                    <span className="text-xs text-[var(--muted-foreground)]">{app.daysElapsed}d / {app.slaDays}d SLA</span>
                    {app.queries > 0 && <span className="text-xs text-purple-600 flex items-center gap-1"><MessageSquare size={10} />{app.queries} quer{app.queries > 1 ? "ies" : "y"}</span>}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Charts */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-xl border border-[var(--border)] p-4">
            <h3 className="text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider mb-3">Weekly Workload</h3>
            <ResponsiveContainer width="100%" height={100}>
              <BarChart data={WORKLOAD_DATA} margin={{ top: 0, right: 0, left: -30, bottom: 0 }}>
                <XAxis dataKey="week" tick={{ fontSize: 9 }} />
                <YAxis tick={{ fontSize: 9 }} />
                <Tooltip />
                <Bar dataKey="received" fill="#1B4FD8" radius={[2, 2, 0, 0]} />
                <Bar dataKey="processed" fill="#16A34A" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white rounded-xl border border-[var(--border)] p-4">
            <h3 className="text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider mb-3">
              Bottleneck Analysis — Prototype
            </h3>
            <div className="space-y-2">
              {BOTTLENECK_DATA.map((b, i) => (
                <div key={b.cause}>
                  <div className="flex justify-between text-xs mb-0.5">
                    <span className="text-[var(--muted-foreground)]">{b.cause}</span>
                    <span className="font-medium">{b.count}</span>
                  </div>
                  <div className="h-1.5 bg-[var(--muted)] rounded-full overflow-hidden">
                    <div className="h-full rounded-full bg-[var(--primary)]" style={{ width: `${(b.count / BOTTLENECK_DATA[0].count) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {selected && (
            <div className="bg-white rounded-xl border border-[var(--border)] p-4">
              <h3 className="font-display font-semibold text-sm text-[var(--foreground)] mb-3">{selected.name}</h3>
              <div className="space-y-2 text-xs">
                <div><span className="text-[var(--muted-foreground)]">Applicant: </span><span className="font-medium">{selected.applicant}</span></div>
                <div><span className="text-[var(--muted-foreground)]">Submitted: </span><span className="font-mono">{selected.submitted}</span></div>
                <div><span className="text-[var(--muted-foreground)]">Days Elapsed: </span><span className={`font-bold ${selected.daysElapsed > selected.slaDays ? "text-red-600" : "text-green-600"}`}>{selected.daysElapsed}</span></div>
                <ApplicationStatusBadge status={selected.status} />
              </div>
              <div className="flex gap-2 mt-3">
                <button className="flex-1 py-1.5 text-xs font-semibold bg-[var(--primary)] text-white rounded-lg hover:opacity-90">
                  Review Application
                </button>
                {selected.queries > 0 && (
                  <button className="flex-1 py-1.5 text-xs font-medium border border-amber-300 text-amber-700 rounded-lg hover:bg-amber-50">
                    View Queries
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
