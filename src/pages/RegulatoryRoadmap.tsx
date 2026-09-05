import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Map, Search, Bot, Loader2, ChevronDown, ChevronRight, ExternalLink, Upload, ShieldCheck } from "lucide-react";
import { DEMO_APPROVALS } from "../data/demo";
import { ApplicabilityBadge, RiskBadge, ReadinessThresholdBadge, VerificationBadge } from "../components/StatusBadge";
import type { Approval } from "../types";

const PHASES = [
  {
    id: "pre-establishment",
    label: "Pre-Establishment",
    description: "Required before setting up your business unit",
    approvalIds: ["app-005", "app-004"], // GST, MSME
  },
  {
    id: "pre-operation",
    label: "Pre-Operation",
    description: "Required before starting manufacturing operations",
    approvalIds: ["app-001", "app-002", "app-003"], // Factory, CTE, E-waste
  },
  {
    id: "operational",
    label: "Operational",
    description: "Required once operations begin",
    approvalIds: ["app-007", "app-008"], // Prof Tax, ESI
  },
  {
    id: "trade",
    label: "Trade & Export",
    description: "For businesses involved in import/export",
    approvalIds: ["app-006"], // IEC
  },
];

const STATUS_COLOR: Record<string, string> = {
  APPROVED: "text-green-700 bg-green-50 border-green-200",
  IN_PROGRESS: "text-blue-700 bg-blue-50 border-blue-200",
  SUBMITTED: "text-indigo-700 bg-indigo-50 border-indigo-200",
  NOT_STARTED: "text-gray-600 bg-gray-50 border-gray-200",
};

function ApprovalCard({ approval, onNavigate }: { approval: Approval; onNavigate: (path: string) => void }) {
  const [expanded, setExpanded] = useState(false);
  const readinessColor = approval.readinessScore >= 80 ? "#16A34A" : approval.readinessScore >= 60 ? "#D97706" : "#DC2626";
  const missing = approval.requiredDocuments.filter((d) => d.status === "MISSING").length;

  return (
    <div className="bg-white rounded-xl border border-[var(--border)] overflow-hidden hover:shadow-sm transition-shadow">
      <div className="flex items-start gap-4 p-4 cursor-pointer" onClick={() => setExpanded(!expanded)}>
        {/* Readiness ring */}
        <div className="relative w-12 h-12 shrink-0">
          <svg viewBox="0 0 36 36" className="w-12 h-12 -rotate-90">
            <circle cx="18" cy="18" r="15.9" fill="none" stroke="#EEF2FF" strokeWidth="3.5" />
            <circle cx="18" cy="18" r="15.9" fill="none" stroke={readinessColor}
              strokeWidth="3.5" strokeDasharray={`${approval.readinessScore} ${100 - approval.readinessScore}`} strokeLinecap="round" />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-[10px] font-bold text-[var(--foreground)]">{approval.readinessScore}%</span>
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <h3 className="font-display font-semibold text-sm text-[var(--foreground)]">{approval.name}</h3>
            <span className="text-[10px] font-mono px-1.5 py-0.5 bg-[var(--muted)] text-[var(--muted-foreground)] rounded">{approval.authority}</span>
            {approval.status && (
              <span className={`text-[10px] font-bold px-1.5 py-0.5 border rounded ${STATUS_COLOR[approval.status]}`}>
                {approval.status.replace("_", " ")}
              </span>
            )}
          </div>
          <p className="text-xs text-[var(--muted-foreground)] mb-2">{approval.department}</p>
          <div className="flex flex-wrap gap-1.5">
            <ApplicabilityBadge level={approval.applicability} />
            <RiskBadge level={approval.riskLevel} />
            <ReadinessThresholdBadge score={approval.readinessScore} />
            {missing > 0 && (
              <span className="text-xs font-medium px-2 py-0.5 bg-red-50 text-red-700 border border-red-200 rounded">
                {missing} doc{missing > 1 ? "s" : ""} missing
              </span>
            )}
          </div>
        </div>
        {expanded ? <ChevronDown size={16} className="text-[var(--muted-foreground)] shrink-0 mt-1" /> : <ChevronRight size={16} className="text-[var(--muted-foreground)] shrink-0 mt-1" />}
      </div>

      {expanded && (
        <div className="border-t border-[var(--border)] px-4 pb-4 pt-3 bg-[var(--background)]">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            {/* Why it applies */}
            <div>
              <p className="text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider mb-2">Why This Applies</p>
              <ul className="space-y-1">
                {approval.triggers.map((t) => (
                  <li key={t} className="flex items-center gap-1.5 text-xs text-[var(--foreground)]">
                    <span className="text-green-600 font-bold">✓</span> {t}
                  </li>
                ))}
              </ul>
              <div className="mt-3 p-2 bg-purple-50 border border-purple-200 rounded-lg">
                <p className="text-xs text-purple-700 font-medium mb-0.5">AI Interpretation</p>
                <p className="text-xs text-purple-700">Based on your business profile — verified against official regulatory rules. AI-generated interpretation.</p>
              </div>
            </div>

            {/* Key info */}
            <div className="space-y-2">
              {approval.feeEstimate && (
                <div><p className="text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider">Fee</p><p className="text-xs text-[var(--foreground)]">{approval.feeEstimate}</p></div>
              )}
              {approval.processingTimeline && (
                <div><p className="text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider">Processing</p><p className="text-xs text-[var(--foreground)]">{approval.processingTimeline}</p></div>
              )}
              <div>
                <p className="text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider mb-1">Source</p>
                <VerificationBadge status={approval.provenance.verificationStatus} />
                <p className="text-xs text-[var(--muted-foreground)] mt-0.5">{approval.provenance.sourceName} · {approval.provenance.lastVerifiedAt}</p>
              </div>
            </div>
          </div>

          {/* Doc checklist */}
          <div className="mb-3">
            <p className="text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider mb-2">Documents</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {approval.requiredDocuments.map((doc) => (
                <div key={doc.id} className="flex items-center gap-2 text-xs p-2 rounded bg-white border border-[var(--border)]">
                  <span className={`font-bold shrink-0 ${doc.status === "UPLOADED" ? "text-green-600" : doc.status === "MISSING" ? "text-red-600" : "text-amber-600"}`}>
                    {doc.status === "UPLOADED" ? "✓" : doc.status === "MISSING" ? "✕" : "⚠"}
                  </span>
                  <span className={`flex-1 truncate ${doc.status === "MISSING" ? "text-red-700" : ""}`}>{doc.name}</span>
                  {doc.status !== "UPLOADED" && (
                    <button className="shrink-0 text-[var(--primary)] hover:underline flex items-center gap-0.5">
                      <Upload size={10} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap gap-2">
            <button onClick={() => onNavigate(`/approvals/${approval.id}`)}
              className="px-3 py-1.5 text-xs font-medium bg-white border border-[var(--border)] text-[var(--foreground)] rounded-lg hover:bg-[var(--muted)] transition-colors">
              View Details
            </button>
            <button onClick={() => onNavigate(`/approvals/${approval.id}`)}
              className="px-3 py-1.5 text-xs font-medium text-purple-700 bg-purple-50 border border-purple-200 rounded-lg hover:bg-purple-100 transition-colors">
              Why Do I Need This?
            </button>
            <button onClick={() => onNavigate(`/readiness/${approval.id}`)}
              className="px-3 py-1.5 text-xs font-medium text-[var(--primary)] bg-[var(--secondary)] border border-blue-200 rounded-lg hover:bg-[var(--primary)] hover:text-white transition-colors">
              Check Readiness
            </button>
            {approval.status !== "APPROVED" && (
              <button onClick={() => onNavigate(`/readiness/${approval.id}`)}
                className="px-3 py-1.5 text-xs font-semibold bg-[var(--primary)] text-white rounded-lg hover:opacity-90 transition-opacity flex items-center gap-1">
                <ExternalLink size={11} /> Get Approval
              </button>
            )}
            {approval.status === "APPROVED" && (
              <span className="px-3 py-1.5 text-xs font-semibold bg-green-600 text-white rounded-lg flex items-center gap-1">
                <ShieldCheck size={11} /> Approved
              </span>
            )}
            <button onClick={() => onNavigate("/applications")}
              className="px-3 py-1.5 text-xs font-medium text-gray-700 bg-gray-50 border border-gray-200 rounded-lg hover:bg-gray-100 transition-colors">
              Track Application
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function RegulatoryRoadmap() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [filterRisk, setFilterRisk] = useState("ALL");
  const [generating, setGenerating] = useState(false);
  const [expandedPhases, setExpandedPhases] = useState<Record<string, boolean>>({
    "pre-establishment": true, "pre-operation": true, "operational": false, "trade": false,
  });

  const togglePhase = (id: string) => setExpandedPhases((p) => ({ ...p, [id]: !p[id] }));

  const filteredApprovals = DEMO_APPROVALS.filter((a) => {
    const matchSearch = !search || a.name.toLowerCase().includes(search.toLowerCase()) || a.department.toLowerCase().includes(search.toLowerCase());
    const matchRisk = filterRisk === "ALL" || a.riskLevel === filterRisk;
    return matchSearch && matchRisk;
  });

  const getPhaseApprovals = (ids: string[]) =>
    ids.map((id) => filteredApprovals.find((a) => a.id === id)).filter(Boolean) as Approval[];

  const handleReanalyze = async () => {
    setGenerating(true);
    await new Promise((r) => setTimeout(r, 2000));
    setGenerating(false);
  };

  const totalReady = DEMO_APPROVALS.filter((a) => a.readinessScore >= 80).length;
  const totalMissing = DEMO_APPROVALS.filter((a) => a.requiredDocuments.some((d) => d.status === "MISSING")).length;
  const totalHigh = DEMO_APPROVALS.filter((a) => a.riskLevel === "HIGH").length;

  return (
    <div className="p-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-start justify-between mb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Map size={20} className="text-[var(--primary)]" />
            <h1 className="font-display text-2xl font-bold text-[var(--foreground)]">My Regulatory Roadmap</h1>
          </div>
          <p className="text-sm text-[var(--muted-foreground)]">ABC Electronics Pvt Ltd · Tamil Nadu · Electronics Manufacturing</p>
        </div>
        <button onClick={handleReanalyze} disabled={generating}
          className="flex items-center gap-2 px-4 py-2.5 bg-[var(--primary)] text-white text-sm font-semibold rounded-lg hover:opacity-90 disabled:opacity-60 transition-opacity">
          {generating ? <Loader2 size={14} className="animate-spin" /> : <Bot size={14} />}
          {generating ? "Analysing..." : "Re-Analyse"}
        </button>
      </div>

      {generating && (
        <div className="bg-[var(--secondary)] border border-blue-200 rounded-xl p-4 mb-5">
          <div className="flex items-center gap-3">
            <Loader2 size={16} className="text-[var(--primary)] animate-spin" />
            <div>
              <p className="text-sm font-semibold text-[var(--primary)]">AI Regulatory Analysis Running</p>
              <p className="text-xs text-[var(--muted-foreground)]">Matching business profile against regulatory rules for Tamil Nadu Electronics Manufacturing…</p>
            </div>
          </div>
        </div>
      )}

      {/* Summary metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
        {[
          { label: "Total Identified", value: DEMO_APPROVALS.length, color: "text-[var(--primary)]" },
          { label: "Ready to Apply", value: totalReady, color: "text-green-600" },
          { label: "Need Documents", value: totalMissing, color: "text-amber-600" },
          { label: "High Risk", value: totalHigh, color: "text-red-600" },
        ].map((m) => (
          <div key={m.label} className="bg-white rounded-xl border border-[var(--border)] p-4 text-center">
            <div className={`text-2xl font-display font-bold ${m.color}`}>{m.value}</div>
            <div className="text-xs text-[var(--muted-foreground)] mt-0.5">{m.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex gap-3 mb-5">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]" />
          <input className="w-full pl-9 pr-4 py-2.5 border border-[var(--border)] rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent"
            placeholder="Search approvals…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="px-3 py-2.5 border border-[var(--border)] rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
          value={filterRisk} onChange={(e) => setFilterRisk(e.target.value)}>
          <option value="ALL">All Risk</option>
          <option value="HIGH">High Risk</option>
          <option value="MEDIUM">Medium Risk</option>
          <option value="LOW">Low Risk</option>
        </select>
      </div>

      {/* Phase-based roadmap */}
      <div className="space-y-4">
        {PHASES.map((phase, phaseIdx) => {
          const phaseApprovals = getPhaseApprovals(phase.approvalIds);
          const isExpanded = expandedPhases[phase.id];
          if (phaseApprovals.length === 0 && search) return null;

          return (
            <div key={phase.id} className="border border-[var(--border)] rounded-xl overflow-hidden">
              {/* Phase header */}
              <button
                onClick={() => togglePhase(phase.id)}
                className="w-full flex items-center gap-4 px-5 py-4 bg-white hover:bg-[var(--background)] transition-colors text-left"
              >
                <div className="w-7 h-7 rounded-full border-2 border-[var(--primary)] bg-[var(--secondary)] flex items-center justify-center shrink-0">
                  <span className="text-xs font-bold text-[var(--primary)]">{phaseIdx + 1}</span>
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-display font-semibold text-sm text-[var(--foreground)]">{phase.label}</span>
                    <span className="text-xs px-2 py-0.5 bg-[var(--muted)] text-[var(--muted-foreground)] rounded-full">{phase.approvalIds.length} approval{phase.approvalIds.length > 1 ? "s" : ""}</span>
                    {phaseIdx > 0 && <span className="text-xs text-[var(--muted-foreground)]">·</span>}
                    {phaseIdx === 0 && <span className="text-xs font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded-full border border-green-200">START HERE</span>}
                  </div>
                  <p className="text-xs text-[var(--muted-foreground)] mt-0.5">{phase.description}</p>
                </div>
                {isExpanded ? <ChevronDown size={16} className="text-[var(--muted-foreground)] shrink-0" /> : <ChevronRight size={16} className="text-[var(--muted-foreground)] shrink-0" />}
              </button>

              {/* Phase connector to next phase */}
              {phaseIdx < PHASES.length - 1 && (
                <div className="absolute left-[3.25rem] w-px h-4 bg-[var(--primary)] opacity-30" />
              )}

              {/* Approval cards */}
              {isExpanded && (
                <div className="border-t border-[var(--border)] bg-[var(--background)] p-4 space-y-3">
                  {phaseApprovals.length > 0 ? (
                    phaseApprovals.map((approval) => (
                      <ApprovalCard key={approval.id} approval={approval} onNavigate={navigate} />
                    ))
                  ) : (
                    <p className="text-sm text-[var(--muted-foreground)] text-center py-4">No approvals match your filters in this phase.</p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <p className="text-xs text-center text-[var(--muted-foreground)] mt-6 pb-2">
        AI-powered analysis based on your business profile and structured regulatory rules. Verify with the relevant government authority.
        Data labelled as <span className="font-mono">DEMO</span> is indicative only.
      </p>
    </div>
  );
}
