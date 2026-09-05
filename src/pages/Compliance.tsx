import { useState } from "react";
import { Calendar, AlertTriangle, CheckCircle2, XCircle, Clock, BarChart3, ExternalLink } from "lucide-react";
import { DEMO_COMPLIANCE } from "../data/demo";
import { RiskBadge, VerificationBadge } from "../components/StatusBadge";
import { useToast } from "../components/Toast";
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer, Tooltip } from "recharts";

const CATEGORY_SCORES = [
  { category: "Business Reg.", score: 100 },
  { category: "Tax", score: 70 },
  { category: "Labour", score: 85 },
  { category: "Environment", score: 30 },
  { category: "Safety", score: 90 },
  { category: "Corporate", score: 100 },
];

const PORTAL_LINKS: Record<string, string> = {
  "E-Waste Annual Return": "https://tnpcb.gov.in",
  "GSTR-1": "https://www.gst.gov.in",
  "PF Monthly Contribution": "https://epfindia.gov.in",
  "ESI Monthly Contribution": "https://esic.gov.in",
  "Professional Tax": "https://www.tnctd.gov.in",
  "Factory License Renewal": "https://labour.tn.gov.in",
  "GSTR-3B": "https://www.gst.gov.in",
  "Annual Return (MCA)": "https://www.mca.gov.in",
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];

export default function Compliance() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<"overview" | "calendar" | "items">("overview");
  const [markedComplete, setMarkedComplete] = useState<Set<string>>(new Set());

  const overallScore = Math.round(
    CATEGORY_SCORES.reduce((s, c) => s + c.score, 0) / CATEGORY_SCORES.length
  );

  const effectiveCompliance = DEMO_COMPLIANCE.map((c) => ({
    ...c,
    status: markedComplete.has(c.id) ? "COMPLIANT" as const : c.status,
  }));

  const OVERDUE = effectiveCompliance.filter((c) => c.status === "OVERDUE");
  const DUE_SOON = effectiveCompliance.filter((c) => c.status === "DUE_SOON");

  const statusIcon = (status: string) => {
    if (status === "COMPLIANT") return <CheckCircle2 size={14} className="text-green-600" />;
    if (status === "OVERDUE") return <XCircle size={14} className="text-red-600" />;
    if (status === "DUE_SOON") return <Clock size={14} className="text-amber-600" />;
    return null;
  };

  const handleMarkComplete = (id: string, name: string) => {
    setMarkedComplete((s) => new Set([...s, id]));
    toast("success", `${name} marked as filed`, "Update confirmed. Verify receipt on the official government portal.");
  };

  const handleFileNow = (name: string) => {
    const url = Object.entries(PORTAL_LINKS).find(([k]) => name.includes(k))?.[1];
    if (url) {
      toast("info", "Redirecting to official portal", `Opening ${url} — complete filing on the official government portal.`);
      window.open(url, "_blank", "noopener,noreferrer");
    } else {
      toast("info", "Visit official portal", "Go to the relevant government portal to file this compliance requirement. Refer to your Regulatory Roadmap for authority contact details.");
    }
  };

  const calendarItems = MONTHS.map((month, i) => ({
    month,
    items: effectiveCompliance.filter((c) => new Date(c.nextDueDate).getMonth() === i),
  }));

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center gap-2 mb-6">
        <Calendar size={20} className="text-[var(--primary)]" />
        <h1 className="font-display text-2xl font-bold text-[var(--foreground)]">Compliance</h1>
      </div>

      {/* Tabs */}
      <div className="flex gap-0 mb-6 border-b border-[var(--border)]">
        {(["overview", "calendar", "items"] as const).map((tab) => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`px-4 py-2.5 text-sm font-medium capitalize transition-colors border-b-2 -mb-px ${
              activeTab === tab ? "border-[var(--primary)] text-[var(--primary)]" : "border-transparent text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
            }`}>
            {tab === "items" ? "All Requirements" : tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {activeTab === "overview" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div className="bg-white rounded-xl border border-[var(--border)] p-6 text-center">
              <div className="text-5xl font-display font-bold text-[var(--primary)] mb-2">{overallScore}</div>
              <div className="text-sm font-medium text-[var(--foreground)]">Compliance Health Score</div>
              <div className="text-xs text-[var(--muted-foreground)] mt-1">out of 100 · Demo data</div>
            </div>
            <div className={`rounded-xl p-5 flex flex-col justify-between ${OVERDUE.length > 0 ? "bg-red-50 border border-red-200" : "bg-green-50 border border-green-200"}`}>
              <div className="flex items-center gap-2 mb-3">
                <XCircle size={16} className={OVERDUE.length > 0 ? "text-red-600" : "text-green-600"} />
                <span className={`text-sm font-semibold ${OVERDUE.length > 0 ? "text-red-700" : "text-green-700"}`}>
                  Overdue ({OVERDUE.length})
                </span>
              </div>
              {OVERDUE.length === 0 ? (
                <p className="text-xs text-green-700">No overdue items</p>
              ) : OVERDUE.map((c) => (
                <div key={c.id} className="flex items-center justify-between mb-1">
                  <span className="text-xs text-red-700">{c.name}</span>
                  <button onClick={() => handleFileNow(c.name)}
                    className="text-xs font-semibold text-red-700 border border-red-300 px-2 py-0.5 rounded hover:bg-red-100 transition-colors flex items-center gap-1">
                    File Now <ExternalLink size={9} />
                  </button>
                </div>
              ))}
            </div>
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 flex flex-col justify-between">
              <div className="flex items-center gap-2 mb-3">
                <AlertTriangle size={16} className="text-amber-600" />
                <span className="text-sm font-semibold text-amber-700">Due Soon ({DUE_SOON.length})</span>
              </div>
              {DUE_SOON.map((c) => (
                <div key={c.id} className="text-xs text-amber-700 mb-1 flex justify-between items-center">
                  <span>{c.name}</span>
                  <span className="font-mono">{c.nextDueDate}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-[var(--border)] p-6">
            <h3 className="font-display font-semibold text-sm text-[var(--foreground)] mb-4 flex items-center gap-2">
              <BarChart3 size={16} className="text-[var(--primary)]" /> Compliance by Category
              <span className="text-xs font-normal font-mono text-amber-700 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded ml-1">DEMO DATA</span>
            </h3>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <ResponsiveContainer width="100%" height={200}>
                <RadarChart data={CATEGORY_SCORES}>
                  <PolarGrid stroke="var(--border)" />
                  <PolarAngleAxis dataKey="category" tick={{ fontSize: 10 }} />
                  <Radar dataKey="score" fill="#1B4FD8" fillOpacity={0.2} stroke="#1B4FD8" />
                  <Tooltip />
                </RadarChart>
              </ResponsiveContainer>
              <div className="space-y-3">
                {CATEGORY_SCORES.map((c) => (
                  <div key={c.category}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-[var(--muted-foreground)]">{c.category}</span>
                      <span className={`font-semibold ${c.score >= 80 ? "text-green-600" : c.score >= 60 ? "text-amber-600" : "text-red-600"}`}>{c.score}%</span>
                    </div>
                    <div className="h-1.5 bg-[var(--muted)] rounded-full overflow-hidden">
                      <div className="h-full rounded-full transition-all" style={{
                        width: `${c.score}%`,
                        backgroundColor: c.score >= 80 ? "#16A34A" : c.score >= 60 ? "#D97706" : "#DC2626"
                      }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === "calendar" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {calendarItems.map(({ month, items }) => (
            <div key={month} className="bg-white rounded-xl border border-[var(--border)] overflow-hidden">
              <div className="px-4 py-3 border-b border-[var(--border)] bg-[var(--background)]">
                <h3 className="font-display font-semibold text-sm text-[var(--foreground)]">{month} 2025</h3>
              </div>
              {items.length === 0 ? (
                <div className="p-4 text-xs text-[var(--muted-foreground)] text-center">No deadlines</div>
              ) : (
                <div className="divide-y divide-[var(--border)]">
                  {items.map((c) => (
                    <div key={c.id} className="p-3 flex items-start gap-2">
                      {statusIcon(c.status)}
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-[var(--foreground)]">{c.name}</p>
                        <p className="text-xs text-[var(--muted-foreground)]">{c.nextDueDate}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className={`text-xs font-medium ${c.status === "OVERDUE" ? "text-red-600" : c.status === "DUE_SOON" ? "text-amber-600" : "text-green-600"}`}>
                            {c.status.replace("_", " ")}
                          </span>
                          {(c.status === "OVERDUE" || c.status === "DUE_SOON") && (
                            <button onClick={() => handleFileNow(c.name)}
                              className="text-[10px] font-semibold text-[var(--primary)] hover:underline flex items-center gap-0.5">
                              File <ExternalLink size={8} />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {activeTab === "items" && (
        <div className="bg-white rounded-xl border border-[var(--border)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[700px]">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--background)]">
                  {["Compliance Requirement", "Category", "Frequency", "Due Date", "Status", "Risk", "Action"].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {effectiveCompliance.map((c) => (
                  <tr key={c.id} className="hover:bg-[var(--background)] transition-colors">
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-[var(--foreground)]">{c.name}</p>
                      <VerificationBadge status={c.provenance.verificationStatus} />
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[var(--muted-foreground)]">{c.category}</td>
                    <td className="px-4 py-3.5 text-xs text-[var(--muted-foreground)]">{c.frequency}</td>
                    <td className="px-4 py-3.5 text-xs font-mono text-[var(--foreground)]">{c.nextDueDate}</td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-1.5">
                        {statusIcon(c.status)}
                        <span className={`text-xs font-medium ${
                          c.status === "COMPLIANT" ? "text-green-600"
                          : c.status === "OVERDUE" ? "text-red-600"
                          : c.status === "DUE_SOON" ? "text-amber-600"
                          : "text-gray-500"
                        }`}>{c.status.replace("_", " ")}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5"><RiskBadge level={c.riskLevel} /></td>
                    <td className="px-4 py-3.5">
                      {c.status === "COMPLIANT" ? (
                        <span className="text-xs text-green-600">✓ Filed</span>
                      ) : (
                        <div className="flex gap-1">
                          <button onClick={() => handleFileNow(c.name)}
                            className="text-xs font-medium text-[var(--primary)] border border-[var(--primary)] px-2 py-1 rounded hover:bg-[var(--secondary)] transition-colors flex items-center gap-1">
                            File <ExternalLink size={9} />
                          </button>
                          <button onClick={() => handleMarkComplete(c.id, c.name)}
                            className="text-xs font-medium text-green-700 border border-green-300 px-2 py-1 rounded hover:bg-green-50 transition-colors">
                            Mark Filed
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
