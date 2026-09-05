import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, ExternalLink, Shield, Upload, AlertTriangle, CheckCircle2, Clock, XCircle } from "lucide-react";
import { DEMO_APPROVALS, DEMO_PORTALS } from "../data/demo";
import { ApplicabilityBadge, RiskBadge, VerificationBadge, DataStatusBadge } from "../components/StatusBadge";
import ReadinessScoreCard from "../components/ReadinessScoreCard";
import PortalRedirectModal from "../components/PortalRedirectModal";

export default function ApprovalDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [showRedirectModal, setShowRedirectModal] = useState(false);
  const [activeTab, setActiveTab] = useState<"overview" | "readiness" | "documents" | "portal">("overview");

  const approval = DEMO_APPROVALS.find((a) => a.id === id);
  const portal = approval?.portalId ? DEMO_PORTALS.find((p) => p.id === approval.portalId) : null;

  if (!approval) return (
    <div className="p-6 text-center">
      <p className="text-[var(--muted-foreground)]">Approval not found.</p>
      <button onClick={() => navigate("/approvals")} className="mt-3 text-[var(--primary)] text-sm hover:underline">← Back to Approvals</button>
    </div>
  );

  const readinessBreakdown = [
    { label: "Eligibility", score: 100, weight: 25 },
    { label: "Documents", score: approval.requiredDocuments.filter((d) => d.status === "UPLOADED").length / approval.requiredDocuments.length * 100, weight: 30 },
    { label: "Business Information", score: 95, weight: 15 },
    { label: "Compliance", score: 85, weight: 20 },
    { label: "Required Data", score: 80, weight: 10 },
  ].map((item) => ({ ...item, score: Math.round(item.score) }));

  const handleGetApproval = () => {
    if (approval.readinessScore >= 80 && portal?.verificationStatus === "VERIFIED") {
      setShowRedirectModal(true);
    }
  };

  const handleConfirmRedirect = () => {
    setShowRedirectModal(false);
    if (portal?.officialUrl) window.open(portal.officialUrl, "_blank", "noopener,noreferrer");
  };

  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "readiness", label: "Readiness" },
    { id: "documents", label: `Documents (${approval.requiredDocuments.length})` },
    { id: "portal", label: "Government Portal" },
  ] as const;

  const missingDocs = approval.requiredDocuments.filter((d) => d.status === "MISSING" || d.status === "NEEDS_VERIFICATION");

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)] mb-5 transition-colors">
        <ArrowLeft size={15} /> Back
      </button>

      {/* Header */}
      <div className="bg-white rounded-xl border border-[var(--border)] p-6 mb-6">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <h1 className="font-display text-xl font-bold text-[var(--foreground)]">{approval.name}</h1>
              <span className="text-xs font-mono px-2 py-0.5 bg-[var(--muted)] text-[var(--muted-foreground)] rounded">{approval.authority}</span>
              <DataStatusBadge status={approval.provenance.dataStatus} />
            </div>
            <p className="text-sm text-[var(--muted-foreground)] mb-3">{approval.department} · {approval.category}</p>
            <div className="flex flex-wrap gap-2">
              <ApplicabilityBadge level={approval.applicability} />
              <RiskBadge level={approval.riskLevel} />
              <VerificationBadge status={approval.provenance.verificationStatus} />
            </div>
          </div>
          <div className="text-center shrink-0">
            <div className="text-3xl font-display font-bold text-[var(--primary)]">{approval.readinessScore}%</div>
            <div className="text-xs text-[var(--muted-foreground)]">Readiness</div>
          </div>
        </div>

        {missingDocs.length > 0 && (
          <div className="flex items-start gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg mb-4">
            <AlertTriangle size={14} className="text-amber-600 mt-0.5 shrink-0" />
            <p className="text-xs text-amber-700">
              {missingDocs.length} document{missingDocs.length > 1 ? "s" : ""} require{missingDocs.length === 1 ? "s" : ""} attention before applying.
            </p>
          </div>
        )}

        <div className="flex flex-wrap gap-2">
          {approval.status !== "APPROVED" ? (
            <button
              onClick={handleGetApproval}
              disabled={approval.readinessScore < 60 || portal?.verificationStatus !== "VERIFIED"}
              className="flex items-center gap-2 px-5 py-2.5 bg-[var(--primary)] text-white text-sm font-semibold rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ExternalLink size={14} /> Get Approval
            </button>
          ) : (
            <span className="flex items-center gap-2 px-4 py-2 bg-green-50 text-green-700 border border-green-200 text-sm font-semibold rounded-lg">
              <CheckCircle2 size={14} /> Approved
            </span>
          )}
          <button onClick={() => navigate("/applications")}
            className="flex items-center gap-2 px-4 py-2 border border-[var(--border)] text-[var(--foreground)] text-sm font-medium rounded-lg hover:bg-[var(--muted)] transition-colors">
            <Clock size={14} /> Track Application
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-0 mb-6 border-b border-[var(--border)] overflow-x-auto">
        {tabs.map((tab) => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2.5 text-sm font-medium whitespace-nowrap transition-colors border-b-2 -mb-px ${
              activeTab === tab.id ? "border-[var(--primary)] text-[var(--primary)]" : "border-transparent text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
            }`}>
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "overview" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl border border-[var(--border)] p-5">
            <h3 className="font-display font-semibold text-sm text-[var(--foreground)] mb-4">Why This Approval Applies</h3>
            <ul className="space-y-2">
              {approval.triggers.map((t) => (
                <li key={t} className="flex items-center gap-2 text-sm text-[var(--foreground)]">
                  <CheckCircle2 size={14} className="text-green-600 shrink-0" /> {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="space-y-4">
            <div className="bg-white rounded-xl border border-[var(--border)] p-5 space-y-3">
              {[
                { label: "Regulatory Category", value: approval.category },
                { label: "Issuing Authority", value: approval.department },
                { label: "Jurisdiction", value: approval.authority === "STATE" ? "State Government — Tamil Nadu" : "Central Government of India" },
                approval.feeEstimate ? { label: "Estimated Fee", value: approval.feeEstimate } : null,
                approval.processingTimeline ? { label: "Processing Timeline", value: approval.processingTimeline } : null,
                { label: "Renewal Required", value: approval.renewalRequired ? `Yes — every ${approval.renewalPeriodYears} year(s)` : "No" },
              ].filter(Boolean).map((item) => (
                <div key={item!.label}>
                  <p className="text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider">{item!.label}</p>
                  <p className="text-sm text-[var(--foreground)] mt-0.5">{item!.value}</p>
                </div>
              ))}
            </div>
            <div className="bg-white rounded-xl border border-[var(--border)] p-5">
              <h3 className="font-display font-semibold text-xs text-[var(--muted-foreground)] uppercase tracking-wider mb-3">Data Source</h3>
              <VerificationBadge status={approval.provenance.verificationStatus} />
              <p className="text-sm font-medium text-[var(--foreground)] mt-2">{approval.provenance.sourceName}</p>
              <p className="text-xs text-[var(--muted-foreground)]">{approval.provenance.sourceAuthority}</p>
              <p className="text-xs text-[var(--muted-foreground)]">Last verified: {approval.provenance.lastVerifiedAt}</p>
            </div>
          </div>
        </div>
      )}

      {activeTab === "readiness" && (
        <ReadinessScoreCard overall={approval.readinessScore} breakdown={readinessBreakdown} />
      )}

      {activeTab === "documents" && (
        <div className="bg-white rounded-xl border border-[var(--border)]">
          <div className="px-5 py-4 border-b border-[var(--border)]">
            <h3 className="font-display font-semibold text-[var(--foreground)]">Required Documents</h3>
            <p className="text-xs text-[var(--muted-foreground)] mt-0.5">Documents with * are mandatory</p>
          </div>
          <div className="divide-y divide-[var(--border)]">
            {approval.requiredDocuments.map((doc) => (
              <div key={doc.id} className="flex items-start gap-4 p-4">
                <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5" style={{
                  backgroundColor: doc.status === "UPLOADED" ? "#DCFCE7" : doc.status === "MISSING" ? "#FEE2E2" : "#FEF3C7"
                }}>
                  {doc.status === "UPLOADED" ? <CheckCircle2 size={14} className="text-green-600" />
                    : doc.status === "MISSING" ? <XCircle size={14} className="text-red-600" />
                    : <AlertTriangle size={14} className="text-amber-600" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[var(--foreground)]">{doc.name}{doc.mandatory ? " *" : ""}</p>
                  <p className="text-xs text-[var(--muted-foreground)] mt-0.5">{doc.description}</p>
                  <p className={`text-xs font-medium mt-1 ${
                    doc.status === "UPLOADED" ? "text-green-600"
                    : doc.status === "MISSING" ? "text-red-600"
                    : "text-amber-600"
                  }`}>
                    {doc.status === "UPLOADED" ? "Uploaded" : doc.status === "MISSING" ? "Required — Not Uploaded" : "Needs Verification"}
                  </p>
                </div>
                {doc.status !== "UPLOADED" && (
                  <button className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-[var(--secondary)] text-[var(--primary)] rounded-lg hover:bg-[var(--primary)] hover:text-white transition-colors shrink-0">
                    <Upload size={12} /> Upload
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "portal" && portal && (
        <div className="bg-white rounded-xl border border-[var(--border)] p-6">
          <div className="flex items-center gap-2 mb-4">
            <Shield size={16} className="text-green-600" />
            <span className="text-sm font-semibold text-green-700">Verified Official Portal</span>
          </div>
          <h3 className="font-display text-lg font-bold text-[var(--foreground)] mb-1">{portal.name}</h3>
          <p className="text-sm text-[var(--muted-foreground)] mb-4">{portal.department}</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
            {[
              { label: "Integration Mode", value: portal.integrationMode },
              { label: "Last Verified", value: portal.lastVerifiedAt },
              { label: "Official URL", value: portal.officialUrl },
              { label: "Services", value: portal.services.join(", ") },
            ].map((item) => (
              <div key={item.label}>
                <p className="text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider">{item.label}</p>
                <p className="text-sm text-[var(--foreground)] mt-0.5 break-all">{item.value}</p>
              </div>
            ))}
          </div>
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg mb-4">
            <p className="text-xs text-amber-700">
              Integration Mode: <strong>REDIRECT</strong> — NIECP-AI will open the verified official government portal in a new tab. You will complete your application directly with the government department.
            </p>
          </div>
          <button onClick={handleGetApproval}
            className="flex items-center gap-2 px-5 py-2.5 bg-[var(--primary)] text-white text-sm font-semibold rounded-lg hover:opacity-90 transition-opacity">
            <ExternalLink size={14} /> Continue to Official Portal
          </button>
        </div>
      )}

      {showRedirectModal && portal && (
        <PortalRedirectModal
          portal={portal}
          approvalName={approval.name}
          onConfirm={handleConfirmRedirect}
          onCancel={() => setShowRedirectModal(false)}
        />
      )}
    </div>
  );
}
