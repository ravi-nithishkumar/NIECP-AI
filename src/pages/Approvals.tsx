import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ShieldCheck, Search } from "lucide-react";
import { DEMO_APPROVALS } from "../data/demo";
import { ApplicabilityBadge, RiskBadge, ReadinessThresholdBadge } from "../components/StatusBadge";

export default function Approvals() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("ALL");

  const filtered = DEMO_APPROVALS.filter((a) => {
    const matchSearch = a.name.toLowerCase().includes(search.toLowerCase()) || a.department.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === "ALL" || a.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const statusColors: Record<string, string> = {
    APPROVED: "text-green-700 bg-green-50 border-green-200",
    IN_PROGRESS: "text-blue-700 bg-blue-50 border-blue-200",
    SUBMITTED: "text-indigo-700 bg-indigo-50 border-indigo-200",
    NOT_STARTED: "text-gray-600 bg-gray-50 border-gray-200",
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center gap-2 mb-6">
        <ShieldCheck size={20} className="text-[var(--primary)]" />
        <h1 className="font-display text-2xl font-bold text-[var(--foreground)]">Approvals</h1>
      </div>

      <div className="flex gap-3 mb-5">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]" />
          <input className="w-full pl-9 pr-4 py-2.5 border border-[var(--border)] rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent"
            placeholder="Search approvals..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="px-3 py-2.5 border border-[var(--border)] rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
          value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
          <option value="ALL">All Status</option>
          <option value="NOT_STARTED">Not Started</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="SUBMITTED">Submitted</option>
          <option value="APPROVED">Approved</option>
        </select>
      </div>

      <div className="bg-white rounded-xl border border-[var(--border)] overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[var(--border)] bg-[var(--background)]">
              <th className="text-left px-4 py-3 text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider">Approval</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider hidden md:table-cell">Applicability</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider hidden lg:table-cell">Risk</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider">Readiness</th>
              <th className="text-left px-4 py-3 text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider hidden sm:table-cell">Status</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {filtered.map((a) => (
              <tr key={a.id} className="hover:bg-[var(--background)] transition-colors cursor-pointer" onClick={() => navigate(`/approvals/${a.id}`)}>
                <td className="px-4 py-3.5">
                  <p className="font-medium text-[var(--foreground)]">{a.name}</p>
                  <p className="text-xs text-[var(--muted-foreground)] mt-0.5">{a.department}</p>
                </td>
                <td className="px-4 py-3.5 hidden md:table-cell">
                  <ApplicabilityBadge level={a.applicability} />
                </td>
                <td className="px-4 py-3.5 hidden lg:table-cell">
                  <RiskBadge level={a.riskLevel} />
                </td>
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-2">
                    <div className="w-20 h-1.5 bg-[var(--muted)] rounded-full overflow-hidden">
                      <div className="h-full rounded-full" style={{
                        width: `${a.readinessScore}%`,
                        backgroundColor: a.readinessScore >= 80 ? "#16A34A" : a.readinessScore >= 60 ? "#D97706" : "#DC2626"
                      }} />
                    </div>
                    <span className="text-xs font-mono font-medium">{a.readinessScore}%</span>
                  </div>
                </td>
                <td className="px-4 py-3.5 hidden sm:table-cell">
                  <span className={`text-xs font-medium px-2 py-0.5 border rounded ${statusColors[a.status || "NOT_STARTED"]}`}>
                    {(a.status || "NOT_STARTED").replace("_", " ")}
                  </span>
                </td>
                <td className="px-4 py-3.5 text-right">
                  <button onClick={(e) => { e.stopPropagation(); navigate(`/approvals/${a.id}`); }}
                    className="text-xs font-semibold text-[var(--primary)] hover:underline whitespace-nowrap">
                    Details →
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
