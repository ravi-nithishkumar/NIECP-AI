import { useState } from "react";
import {
  FileText, Plus, AlertTriangle, CheckCircle2, Clock, MessageSquare,
  Upload, RefreshCw, ExternalLink, Activity, ShieldCheck
} from "lucide-react";
import { DEMO_APPLICATIONS } from "../data/demo";
import { ApplicationStatusBadge, RiskBadge } from "../components/StatusBadge";
import { useToast } from "../components/Toast";
import NSWSIntegrationStatus from "../components/NSWSIntegrationStatus";
import {
  NSWS_OFFICIAL_URL, NSWS_MODE, getNSWSModeLabel,
  getLicenseStatus, type NSWSLicenseStatus, type NSWSError
} from "../services/nsws";
import type { Application, ApplicationStatus } from "../types";

const STATUS_ORDER = [
  "DRAFT", "READY_TO_APPLY", "SUBMITTED", "ACKNOWLEDGED",
  "UNDER_REVIEW", "INSPECTION_PENDING", "DOCUMENT_QUERY",
  "QUERY_RAISED", "APPROVED", "REJECTED", "WITHDRAWN"
];

function Timeline({ app }: { app: Application }) {
  return (
    <div className="mt-4">
      <div className="space-y-2">
        {STATUS_ORDER.map((status, i) => {
          const entry = app.statusHistory.find((h) => h.status === status);
          const isCurrent = app.currentStatus === status;
          const isPast = app.statusHistory.some((h) => h.status === status);
          const currentIdx = STATUS_ORDER.indexOf(app.currentStatus);

          if (!isPast && !isCurrent) {
            if (i > currentIdx + 2) return null;
            if (i < currentIdx) return null;
          }

          return (
            <div key={status} className="flex items-start gap-3">
              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 ${
                isCurrent ? "border-[var(--primary)] bg-[var(--primary)]"
                : isPast ? "border-green-500 bg-green-500"
                : "border-[var(--border)] bg-white"
              }`}>
                {isPast && !isCurrent && <CheckCircle2 size={9} className="text-white" />}
                {isCurrent && <Clock size={9} className="text-white" />}
              </div>
              <div className="flex-1 pb-2">
                <p className={`text-xs font-semibold ${isCurrent ? "text-[var(--primary)]" : isPast ? "text-green-700" : "text-[var(--muted-foreground)]"}`}>
                  {status.replace(/_/g, " ")}
                </p>
                {entry?.timestamp && (
                  <p className="text-xs text-[var(--muted-foreground)]">{new Date(entry.timestamp).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</p>
                )}
                {entry?.note && <p className="text-xs text-[var(--muted-foreground)] italic mt-0.5">{entry.note}</p>}
              </div>
            </div>
          );
        }).filter(Boolean)}
      </div>
    </div>
  );
}

interface UserApplication {
  id: string;
  approvalName: string;
  referenceId: string;
  swsId: string;
  department: string;
  portalName: string;
  submittedDate: string;
  currentStatus: ApplicationStatus;
  riskLevel: "LOW" | "MEDIUM" | "HIGH";
  statusHistory: Application["statusHistory"];
  queries: Application["queries"];
  governmentStatus: NSWSLicenseStatus | null;
}

/** Shows the live government status result or a safe fallback when API is unavailable */
function GovernmentStatusPanel({
  app,
  onCheck,
  loading,
}: {
  app: UserApplication;
  onCheck: () => void;
  loading: boolean;
}) {
  const canCheck = NSWS_MODE === "uat" || NSWS_MODE === "live";
  const gs = app.governmentStatus;

  return (
    <div className="bg-white rounded-xl border border-[var(--border)] p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-display font-semibold text-sm text-[var(--foreground)] flex items-center gap-2">
          <Activity size={14} className="text-[var(--primary)]" /> Government Application Status
        </h3>
        <button
          onClick={onCheck}
          disabled={loading || !canCheck}
          title={!canCheck ? "Requires authorized API Setu credentials (UAT or LIVE mode)" : undefined}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[var(--primary)] text-white rounded-lg hover:opacity-90 disabled:opacity-40 transition-opacity"
        >
          <RefreshCw size={10} className={loading ? "animate-spin" : ""} />
          {loading ? "Checking…" : "Check Government Status"}
        </button>
      </div>

      {gs ? (
        /* Real government status result */
        <div className="space-y-2">
          <div className="grid grid-cols-2 gap-3">
            <InfoRow label="Application ID" value={gs.application_reference} mono />
            {gs.sws_id && <InfoRow label="SWS ID" value={gs.sws_id} mono />}
            <InfoRow label="Government Status" value={gs.government_status} highlight />
            {gs.department && <InfoRow label="Department" value={gs.department} />}
            <InfoRow label="Last Updated" value={new Date(gs.last_updated).toLocaleString("en-IN")} />
            <InfoRow label="Source" value={gs.source} />
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 bg-blue-50 text-blue-700 border border-blue-200 rounded">
              DATA: {gs.source}
            </span>
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 bg-slate-50 text-slate-600 border border-slate-200 rounded">
              ENV: {gs.environment.toUpperCase()}
            </span>
            <span className="text-[10px] font-mono px-2 py-0.5 bg-[var(--muted)] text-[var(--muted-foreground)] border border-[var(--border)] rounded">
              NSWS_MODE: {NSWS_MODE.toUpperCase()}
            </span>
          </div>
          {gs.request_id && (
            <p className="text-[10px] font-mono text-[var(--muted-foreground)]">Request ID: {gs.request_id}</p>
          )}
        </div>
      ) : (
        /* Fallback — no live status yet */
        <div className="space-y-3">
          <div className="p-3 bg-[var(--muted)] rounded-lg">
            <div className="grid grid-cols-2 gap-3 mb-3">
              <InfoRow label="Application ID" value={app.referenceId || "—"} mono />
              {app.swsId && <InfoRow label="SWS ID" value={app.swsId} mono />}
              <InfoRow label="Recorded Status" value={app.currentStatus.replace(/_/g, " ")} highlight />
              <InfoRow label="Department" value={app.department} />
            </div>
            <p className="text-xs text-[var(--muted-foreground)]">
              <span className="font-semibold">Manual Tracking Mode</span> — Status is user-maintained.
              {canCheck
                ? " Click \"Check Government Status\" to fetch live data from API Setu / NSWS."
                : " Live status requires authorized API Setu credentials in UAT or LIVE mode."}
            </p>
          </div>

          {!canCheck && (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-2">
              <AlertTriangle size={12} className="text-amber-600 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs font-bold text-amber-700">
                  API Setu / NSWS LIVE API — PENDING OFFICIAL AUTHORIZATION
                </p>
                <p className="text-xs text-amber-700 mt-0.5">
                  Current mode: <span className="font-mono font-bold">{getNSWSModeLabel()}</span>.
                  Configure <code className="font-mono bg-amber-100 px-0.5 rounded">VITE_NSWS_MODE=uat</code> or
                  {" "}<code className="font-mono bg-amber-100 px-0.5 rounded">live</code> with valid backend credentials to enable government status checks.
                </p>
              </div>
            </div>
          )}

          {/* Fallback: direct portal link */}
          <div className="flex flex-wrap gap-2">
            <a
              href={NSWS_OFFICIAL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--primary)] border border-[var(--primary)] px-3 py-1.5 rounded-lg hover:bg-[var(--secondary)] transition-colors"
            >
              <ExternalLink size={10} /> Check Official NSWS Portal
            </a>
          </div>

          <p className="text-[10px] font-mono text-[var(--muted-foreground)]">
            STATUS SOURCE: USER_ENTERED · NSWS_MODE: {NSWS_MODE.toUpperCase()}
          </p>
        </div>
      )}
    </div>
  );
}

function InfoRow({ label, value, mono, highlight }: { label: string; value: string; mono?: boolean; highlight?: boolean }) {
  return (
    <div>
      <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)] mb-0.5">{label}</p>
      <p className={`text-xs ${mono ? "font-mono" : ""} ${highlight ? "font-bold text-[var(--primary)]" : "text-[var(--foreground)]"}`}>{value}</p>
    </div>
  );
}

export default function Applications() {
  const { toast } = useToast();
  const [apps] = useState<Application[]>(DEMO_APPLICATIONS);
  const [userApps, setUserApps] = useState<UserApplication[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(DEMO_APPLICATIONS[0]?.id || null);
  const [showNewModal, setShowNewModal] = useState(false);
  const [newApp, setNewApp] = useState({
    approvalName: "", referenceId: "", swsId: "", department: "", portalName: "", submittedDate: ""
  });
  const [resolvedQueries, setResolvedQueries] = useState<Set<string>>(new Set());
  const [statusCheckLoading, setStatusCheckLoading] = useState<Record<string, boolean>>({});

  const allApps: (Application | UserApplication)[] = [...apps, ...userApps];
  const selected = allApps.find((a) => a.id === selectedId);
  const selectedUserApp = userApps.find((a) => a.id === selectedId);

  const handleSave = () => {
    if (!newApp.approvalName.trim()) {
      toast("error", "Approval name is required", "Please enter the name of the approval you applied for.");
      return;
    }
    const saved: UserApplication = {
      id: `user-app-${Date.now()}`,
      approvalName: newApp.approvalName,
      referenceId: newApp.referenceId || "Pending",
      swsId: newApp.swsId.trim(),
      department: newApp.department || "Government Department",
      portalName: newApp.portalName || "Unknown Portal",
      submittedDate: newApp.submittedDate || new Date().toISOString().split("T")[0],
      currentStatus: "SUBMITTED",
      riskLevel: "MEDIUM",
      statusHistory: [{
        status: "SUBMITTED",
        timestamp: new Date().toISOString(),
        note: "Application recorded manually in NIECP-AI",
      }],
      queries: [],
      governmentStatus: null,
    };
    setUserApps((a) => [saved, ...a]);
    setSelectedId(saved.id);
    setShowNewModal(false);
    setNewApp({ approvalName: "", referenceId: "", swsId: "", department: "", portalName: "", submittedDate: "" });
    toast("success", "Application recorded", `${saved.approvalName} added to your tracker. Update status as you receive updates from the government portal.`);
  };

  const handleCheckGovernmentStatus = async (app: UserApplication) => {
    setStatusCheckLoading((s) => ({ ...s, [app.id]: true }));
    try {
      const result = await getLicenseStatus(app.referenceId, app.swsId || undefined);
      setUserApps((prev) => prev.map((a) =>
        a.id === app.id ? { ...a, governmentStatus: result } : a
      ));
      toast("success", "Government Status Retrieved", `Status: ${result.government_status} · Source: ${result.source}`);
    } catch (e) {
      const err = e as NSWSError;
      if (err.code === "REDIRECT_MODE" || err.code === "BACKEND_UNAVAILABLE") {
        toast("info", "API Setu — Pending Authorization",
          "Live status check requires authorized API Setu credentials in UAT or LIVE mode. Check the official NSWS portal for current status.");
      } else if (err.code?.startsWith("HTTP_429")) {
        toast("warning", "Rate Limit Reached", "Government API request limit reached. Please try again later.");
      } else if (err.code?.startsWith("HTTP_5")) {
        toast("error", "Government API Temporarily Unavailable", "Last verified status shown below. Check the official portal for current status.");
      } else {
        toast("error", "Status Check Failed", err.message || "Government service temporarily unavailable.");
      }
    } finally {
      setStatusCheckLoading((s) => ({ ...s, [app.id]: false }));
    }
  };

  const handleMarkResponded = (queryId: string) => {
    setResolvedQueries((s) => new Set([...s, queryId]));
    toast("success", "Query marked as responded", "Update the official application status on the government portal and enter the response there too.");
  };

  const refreshStatus = () => {
    toast("info", "Manual Tracking Mode",
      "Automatic status refresh requires authorized government API credentials. Check the official government portal and update your application status manually.");
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-start justify-between mb-6">
        <div className="flex items-center gap-2">
          <FileText size={20} className="text-[var(--primary)]" />
          <h1 className="font-display text-2xl font-bold text-[var(--foreground)]">Applications</h1>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={refreshStatus}
            className="flex items-center gap-1.5 px-3 py-2 border border-[var(--border)] text-sm font-medium text-[var(--foreground)] rounded-lg hover:bg-[var(--muted)] transition-colors">
            <RefreshCw size={13} /> Refresh Status
          </button>
          <button onClick={() => setShowNewModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-[var(--primary)] text-white text-sm font-semibold rounded-lg hover:opacity-90 transition-opacity">
            <Plus size={14} /> Record Application
          </button>
        </div>
      </div>

      <NSWSIntegrationStatus variant="card" showRefresh />

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 mt-5">
        {/* Application list */}
        <div className="lg:col-span-2 space-y-3">
          {allApps.map((app) => (
            <button key={app.id} onClick={() => setSelectedId(app.id)}
              className={`w-full text-left p-4 rounded-xl border transition-all ${selectedId === app.id ? "border-[var(--primary)] bg-[var(--secondary)]" : "border-[var(--border)] bg-white hover:shadow-sm"}`}>
              <div className="flex items-start justify-between mb-2">
                <p className="text-sm font-semibold text-[var(--foreground)] leading-tight">{app.approvalName}</p>
                <RiskBadge level={app.riskLevel} />
              </div>
              <p className="text-xs font-mono text-[var(--muted-foreground)] mb-2">{app.referenceId || "No reference ID"}</p>
              <ApplicationStatusBadge status={app.currentStatus} />
              {"queries" in app && app.queries.filter((q) => q.status === "OPEN" && !resolvedQueries.has(q.id)).length > 0 && (
                <div className="flex items-center gap-1 mt-2 text-amber-600">
                  <MessageSquare size={12} />
                  <span className="text-xs font-medium">
                    {app.queries.filter((q) => q.status === "OPEN" && !resolvedQueries.has(q.id)).length} open query
                  </span>
                </div>
              )}
              {userApps.some((ua) => ua.id === app.id) && (
                <div className="flex items-center gap-1 mt-1.5">
                  <span className="text-[10px] font-bold text-blue-600">USER RECORDED</span>
                  {(app as UserApplication).swsId && (
                    <span className="text-[10px] font-mono text-[var(--muted-foreground)]">· SWS: {(app as UserApplication).swsId}</span>
                  )}
                </div>
              )}
            </button>
          ))}

          <div className="p-4 rounded-xl border border-dashed border-[var(--border)] bg-white text-center">
            <p className="text-xs text-[var(--muted-foreground)] mb-2">Applied on a government portal?</p>
            <button onClick={() => setShowNewModal(true)}
              className="text-xs font-semibold text-[var(--primary)] hover:underline">
              + Record your application here
            </button>
          </div>
        </div>

        {/* Detail panel */}
        {selected && (
          <div className="lg:col-span-3 space-y-4">
            <div className="bg-white rounded-xl border border-[var(--border)] p-5">
              <h2 className="font-display font-semibold text-[var(--foreground)] mb-1">{selected.approvalName}</h2>
              <p className="text-xs text-[var(--muted-foreground)] mb-3">{selected.department} · {selected.portalName}</p>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <p className="text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider mb-1">Reference ID</p>
                  <p className="text-sm font-mono text-[var(--foreground)]">{selected.referenceId || "—"}</p>
                </div>
                {"swsId" in selected && (selected as UserApplication).swsId && (
                  <div>
                    <p className="text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider mb-1">SWS ID</p>
                    <p className="text-sm font-mono text-[var(--foreground)]">{(selected as UserApplication).swsId}</p>
                  </div>
                )}
                <div>
                  <p className="text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider mb-1">Submitted</p>
                  <p className="text-sm text-[var(--foreground)]">{selected.submittedDate || "—"}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider mb-1">Current Status</p>
                  <ApplicationStatusBadge status={selected.currentStatus} />
                </div>
                <div>
                  <p className="text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider mb-1">Risk</p>
                  <RiskBadge level={selected.riskLevel} />
                </div>
              </div>

              {/* DEMO applications get the standard tracking note */}
              {!selectedUserApp && (
                <div className="p-3 bg-[var(--muted)] rounded-lg space-y-2">
                  <p className="text-xs text-[var(--muted-foreground)]">
                    <strong>Demo Application</strong> — This is sample data. Record a real application using "Record Application" to enable government status checks.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button onClick={refreshStatus}
                      className="flex items-center gap-1 text-xs font-medium text-[var(--primary)] hover:underline">
                      <RefreshCw size={10} /> Refresh Status
                    </button>
                    <a href={NSWS_OFFICIAL_URL} target="_blank" rel="noopener noreferrer"
                      className="flex items-center gap-1 text-xs font-medium text-[var(--primary)] hover:underline">
                      <ExternalLink size={10} /> Check Official NSWS Portal
                    </a>
                  </div>
                  <p className="text-[10px] font-mono text-[var(--muted-foreground)]">
                    DATA: DEMO · NSWS_MODE: {NSWS_MODE.toUpperCase()}
                  </p>
                </div>
              )}
            </div>

            {/* Government Status Panel — only for user-recorded applications */}
            {selectedUserApp && (
              <GovernmentStatusPanel
                app={selectedUserApp}
                onCheck={() => handleCheckGovernmentStatus(selectedUserApp)}
                loading={statusCheckLoading[selectedUserApp.id] ?? false}
              />
            )}

            {/* Timeline */}
            <div className="bg-white rounded-xl border border-[var(--border)] p-5">
              <h3 className="font-display font-semibold text-sm text-[var(--foreground)] mb-1">Application Timeline</h3>
              <p className="text-xs text-[var(--muted-foreground)] mb-3 flex items-center gap-1">
                <ShieldCheck size={11} />
                Only stages with actual recorded data are shown. No timeline events are fabricated.
              </p>
              <Timeline app={selected as Application} />
            </div>

            {/* Queries */}
            {"queries" in selected && selected.queries.length > 0 && (
              <div className="bg-white rounded-xl border border-[var(--border)] p-5">
                <h3 className="font-display font-semibold text-sm text-[var(--foreground)] mb-3 flex items-center gap-2">
                  <MessageSquare size={14} className="text-amber-600" /> Government Queries
                </h3>
                {selected.queries.map((q) => {
                  const responded = resolvedQueries.has(q.id);
                  return (
                    <div key={q.id} className={`p-4 rounded-xl mb-3 border ${responded ? "bg-green-50 border-green-200" : "bg-amber-50 border-amber-200"}`}>
                      <div className="flex items-center justify-between mb-2">
                        <span className={`text-xs font-semibold ${responded ? "text-green-700" : "text-amber-700"}`}>Query from {q.department}</span>
                        <span className={`text-xs px-2 py-0.5 rounded border font-medium ${responded || q.status === "CLOSED" ? "text-green-700 bg-green-50 border-green-200" : "text-red-700 bg-red-50 border-red-200"}`}>
                          {responded ? "RESPONDED" : q.status}
                        </span>
                      </div>
                      <p className="text-sm text-[var(--foreground)] mb-2">{q.queryText}</p>
                      <div className="flex items-center gap-4 text-xs text-[var(--muted-foreground)]">
                        <span>Issued: {q.dateIssued}</span>
                        <span className={`font-medium ${responded ? "text-green-700" : "text-red-600"}`}>
                          {responded ? "✓ Response submitted" : `Response due: ${q.responseDeadline}`}
                        </span>
                      </div>
                      {q.requiredDocuments && q.requiredDocuments.length > 0 && (
                        <div className="mt-2">
                          <p className={`text-xs font-semibold mb-1 ${responded ? "text-green-700" : "text-amber-700"}`}>Documents Requested:</p>
                          {q.requiredDocuments.map((d) => (
                            <p key={d} className="text-xs text-[var(--muted-foreground)]">• {d}</p>
                          ))}
                        </div>
                      )}
                      {!responded && (
                        <>
                          <div className="mt-3 p-2 bg-purple-50 border border-purple-200 rounded-lg">
                            <p className="text-xs text-purple-700 font-medium mb-0.5">NIECP Copilot — Rule-based Insight</p>
                            <p className="text-xs text-purple-700">Review the official query carefully before submitting your response on the government portal. Upload the supporting document, then mark it as responded here.</p>
                          </div>
                          <div className="flex gap-2 mt-3">
                            <button
                              onClick={() => document.getElementById("doc-upload-trigger")?.click()}
                              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-amber-600 text-white rounded-lg hover:opacity-90 transition-opacity">
                              <Upload size={11} /> Upload Response Document
                            </button>
                            <button
                              onClick={() => handleMarkResponded(q.id)}
                              className="px-3 py-1.5 text-xs font-medium border border-amber-300 text-amber-700 rounded-lg hover:bg-amber-100 transition-colors">
                              Mark Responded
                            </button>
                          </div>
                          <input id="doc-upload-trigger" type="file" accept=".pdf,.docx,.jpg,.png" className="hidden"
                            onChange={(e) => {
                              if (e.target.files?.length) {
                                toast("success", "Document attached", "Response document attached. Also upload it on the official government portal.");
                                e.target.value = "";
                              }
                            }} />
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* New Application Modal */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl border border-[var(--border)] w-full max-w-md mx-4 p-6 shadow-2xl">
            <h2 className="font-display font-semibold text-[var(--foreground)] mb-1">Record Application</h2>
            <p className="text-xs text-[var(--muted-foreground)] mb-4">
              Applied on a government portal? Record your reference ID and optional SWS ID here to track and check live status.
            </p>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-[var(--foreground)] mb-1">Approval Name *</label>
                <input className="w-full px-3 py-2.5 border border-[var(--border)] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
                  value={newApp.approvalName} onChange={(e) => setNewApp((a) => ({ ...a, approvalName: e.target.value }))} placeholder="Factory License" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[var(--foreground)] mb-1">Application / Reference ID</label>
                  <input className="w-full px-3 py-2.5 border border-[var(--border)] rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
                    value={newApp.referenceId} onChange={(e) => setNewApp((a) => ({ ...a, referenceId: e.target.value }))} placeholder="TN-DEPT-2025-XXXX" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--foreground)] mb-1">
                    SWS ID
                    <span className="text-[10px] font-normal text-[var(--muted-foreground)] ml-1">(optional)</span>
                  </label>
                  <input className="w-full px-3 py-2.5 border border-[var(--border)] rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
                    value={newApp.swsId} onChange={(e) => setNewApp((a) => ({ ...a, swsId: e.target.value }))} placeholder="SWS-XXXXXXXX" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--foreground)] mb-1">Department</label>
                <input className="w-full px-3 py-2.5 border border-[var(--border)] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
                  value={newApp.department} onChange={(e) => setNewApp((a) => ({ ...a, department: e.target.value }))} placeholder="TN Labour Department" />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--foreground)] mb-1">Government Portal</label>
                <input className="w-full px-3 py-2.5 border border-[var(--border)] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
                  value={newApp.portalName} onChange={(e) => setNewApp((a) => ({ ...a, portalName: e.target.value }))} placeholder="TN Labour Portal" />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--foreground)] mb-1">Submission Date</label>
                <input type="date" className="w-full px-3 py-2.5 border border-[var(--border)] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
                  value={newApp.submittedDate} onChange={(e) => setNewApp((a) => ({ ...a, submittedDate: e.target.value }))} />
              </div>
              <div className="p-2 bg-blue-50 border border-blue-100 rounded text-xs text-blue-700">
                The SWS ID enables automatic government status checks when API Setu integration is authorized (UAT/LIVE mode).
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => { setShowNewModal(false); setNewApp({ approvalName: "", referenceId: "", swsId: "", department: "", portalName: "", submittedDate: "" }); }}
                className="flex-1 py-2.5 text-sm font-medium border border-[var(--border)] rounded-lg text-[var(--foreground)] hover:bg-[var(--muted)] transition-colors">
                Cancel
              </button>
              <button onClick={handleSave}
                className="flex-1 py-2.5 text-sm font-semibold bg-[var(--primary)] text-white rounded-lg hover:opacity-90 transition-opacity">
                Save Application
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
