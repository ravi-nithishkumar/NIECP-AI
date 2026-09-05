import { useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  CheckCircle2, XCircle, AlertTriangle, Upload, ExternalLink,
  ArrowLeft, Loader2, ShieldCheck, Info
} from "lucide-react";
import { DEMO_APPROVALS, DEMO_PORTALS } from "../data/demo";
import { RiskBadge, VerificationBadge, DataStatusBadge } from "../components/StatusBadge";
import PortalRedirectModal from "../components/PortalRedirectModal";
import { useToast } from "../components/Toast";

type CheckStatus = "PASS" | "FAIL" | "WARNING";

interface Check {
  name: string;
  score: number;
  weight: number;
  status: CheckStatus;
  note: string;
}

function getChecks(
  approval: ReturnType<typeof DEMO_APPROVALS.find>,
  userUploaded: Set<string>
): Check[] {
  if (!approval) return [];
  const docs = approval.requiredDocuments;
  const uploaded = docs.filter((d) => d.status === "UPLOADED" || userUploaded.has(d.id)).length;
  const total = docs.length;
  const docScore = total === 0 ? 100 : Math.round((uploaded / total) * 100);

  const docStatus: CheckStatus = docScore >= 80 ? "PASS" : docScore >= 60 ? "WARNING" : "FAIL";

  return [
    {
      name: "Eligibility",
      score: 100,
      weight: 25,
      status: "PASS",
      note: "All eligibility criteria are satisfied based on your business profile.",
    },
    {
      name: "Documents",
      score: docScore,
      weight: 30,
      status: docStatus,
      note: `${uploaded} of ${total} required documents uploaded.`,
    },
    {
      name: "Business Information",
      score: 100,
      weight: 15,
      status: "PASS",
      note: "Business profile is complete with all required fields.",
    },
    {
      name: "Compliance",
      score: 85,
      weight: 20,
      status: "WARNING",
      note: "E-Waste compliance is overdue. Minor impact on this application.",
    },
    {
      name: "Application Data",
      score: 80,
      weight: 10,
      status: "WARNING",
      note: "Some application-specific data fields are incomplete.",
    },
  ];
}

function computeOverall(checks: Check[]) {
  const totalWeight = checks.reduce((s, c) => s + c.weight, 0);
  return Math.round(checks.reduce((s, c) => s + (c.score * c.weight) / totalWeight, 0));
}

const THRESHOLD = (score: number) =>
  score >= 95
    ? { label: "READY TO APPLY", color: "#16A34A", bg: "bg-green-50", border: "border-green-200", text: "text-green-700" }
    : score >= 80
    ? { label: "READY WITH REVIEW", color: "#1B4FD8", bg: "bg-blue-50", border: "border-blue-200", text: "text-blue-700" }
    : score >= 60
    ? { label: "ATTENTION REQUIRED", color: "#D97706", bg: "bg-amber-50", border: "border-amber-200", text: "text-amber-700" }
    : { label: "NOT READY", color: "#DC2626", bg: "bg-red-50", border: "border-red-200", text: "text-red-700" };

const ALLOWED_TYPES = ["application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document", "image/jpeg", "image/jpg", "image/png"];
const MAX_SIZE_MB = 10;

export default function ApplicationReadiness() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [validating, setValidating] = useState(false);
  const [validated, setValidated] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [userUploaded, setUserUploaded] = useState<Set<string>>(new Set());
  const uploadRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const approval = DEMO_APPROVALS.find((a) => a.id === id) || DEMO_APPROVALS[0];
  const portal = approval.portalId ? DEMO_PORTALS.find((p) => p.id === approval.portalId) : null;

  const checks = getChecks(approval, userUploaded);
  const overall = computeOverall(checks);
  const threshold = THRESHOLD(overall);

  const getMissingDocs = () =>
    approval.requiredDocuments.filter(
      (d) => d.status === "MISSING" && !userUploaded.has(d.id)
    );

  const getNeedsVerification = () =>
    approval.requiredDocuments.filter(
      (d) => d.status === "NEEDS_VERIFICATION" && !userUploaded.has(d.id)
    );

  const missing = getMissingDocs();
  const needsVerification = getNeedsVerification();
  const canProceed = overall >= 60 && portal?.verificationStatus === "VERIFIED";

  const runValidation = async () => {
    setValidating(true);
    await new Promise((r) => setTimeout(r, 1800));
    setValidating(false);
    setValidated(true);
  };

  const handleUploadFile = (docId: string, docName: string, files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];

    if (!ALLOWED_TYPES.includes(file.type)) {
      toast("error", "Unsupported file type", "Please upload a PDF, DOCX, JPG, or PNG file.");
      return;
    }
    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      toast("error", "File too large", `Maximum file size is ${MAX_SIZE_MB} MB.`);
      return;
    }

    setUserUploaded((s) => new Set([...s, docId]));
    toast("success", `${docName} uploaded`, "Document recorded. Re-run Readiness Check to update your score.");
  };

  const statusIcon = (status: CheckStatus) =>
    status === "PASS" ? <CheckCircle2 size={15} className="text-green-600 shrink-0" />
    : status === "FAIL" ? <XCircle size={15} className="text-red-600 shrink-0" />
    : <AlertTriangle size={15} className="text-amber-600 shrink-0" />;

  return (
    <div className="p-4 sm:p-6 max-w-4xl mx-auto">
      <button onClick={() => navigate(-1)}
        className="flex items-center gap-1.5 text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)] mb-5 transition-colors">
        <ArrowLeft size={15} /> Back
      </button>

      <div className="flex items-center gap-2 mb-6">
        <ShieldCheck size={20} className="text-[var(--primary)]" />
        <h1 className="font-display text-xl font-bold text-[var(--foreground)]">Application Readiness</h1>
      </div>

      {/* Approval header */}
      <div className="bg-white rounded-xl border border-[var(--border)] p-5 mb-5">
        <div className="flex flex-col sm:flex-row items-start gap-4">
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <h2 className="font-display font-semibold text-lg text-[var(--foreground)]">{approval.name}</h2>
              <DataStatusBadge status={approval.provenance.dataStatus} />
            </div>
            <p className="text-sm text-[var(--muted-foreground)] mb-3">{approval.department}</p>
            <div className="flex flex-wrap gap-2">
              <RiskBadge level={approval.riskLevel} />
              <VerificationBadge status={approval.provenance.verificationStatus} />
            </div>
          </div>
          {!validated ? (
            <button onClick={runValidation} disabled={validating}
              className="flex items-center gap-2 px-5 py-3 bg-[var(--primary)] text-white text-sm font-semibold rounded-xl hover:opacity-90 transition-opacity disabled:opacity-60 shrink-0">
              {validating ? <Loader2 size={14} className="animate-spin" /> : <ShieldCheck size={14} />}
              {validating ? "Validating…" : "Run Readiness Check"}
            </button>
          ) : (
            <div className="text-center shrink-0">
              <div className="text-3xl font-display font-bold" style={{ color: threshold.color }}>{overall}%</div>
              <div className={`text-xs font-bold mt-1 px-2 py-0.5 rounded ${threshold.bg} ${threshold.text} border ${threshold.border}`}>
                {threshold.label}
              </div>
            </div>
          )}
        </div>
      </div>

      {validating && (
        <div className="bg-[var(--secondary)] border border-blue-200 rounded-xl p-5 mb-5">
          <div className="flex items-center gap-3">
            <Loader2 size={18} className="text-[var(--primary)] animate-spin" />
            <div>
              <p className="text-sm font-semibold text-[var(--primary)]">Running Readiness Validation</p>
              <p className="text-xs text-[var(--muted-foreground)] mt-0.5">Checking eligibility, documents, compliance, and business data…</p>
            </div>
          </div>
        </div>
      )}

      {validated && (
        <>
          {/* Readiness score breakdown */}
          <div className="bg-white rounded-xl border border-[var(--border)] p-5 mb-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-semibold text-sm text-[var(--foreground)]">Readiness Score Breakdown</h3>
              <button onClick={runValidation}
                className="text-xs text-[var(--primary)] hover:underline font-medium">
                Re-run Check
              </button>
            </div>

            <div className="flex flex-col sm:flex-row items-start gap-6 mb-5">
              <div className="relative w-24 h-24 shrink-0 mx-auto sm:mx-0">
                <svg viewBox="0 0 36 36" className="w-24 h-24 -rotate-90">
                  <circle cx="18" cy="18" r="15.9" fill="none" stroke="#EEF2FF" strokeWidth="3" />
                  <circle cx="18" cy="18" r="15.9" fill="none" stroke={threshold.color} strokeWidth="3"
                    strokeDasharray={`${overall} ${100 - overall}`} strokeLinecap="round" />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-display font-bold" style={{ color: threshold.color }}>{overall}%</span>
                  <span className="text-[9px] text-[var(--muted-foreground)]">Overall</span>
                </div>
              </div>

              <div className="flex-1 w-full space-y-3">
                {checks.map((check) => (
                  <div key={check.name}>
                    <div className="flex items-center gap-2 mb-1">
                      {statusIcon(check.status)}
                      <span className="text-xs font-medium text-[var(--foreground)] flex-1">{check.name}</span>
                      <span className="text-xs text-[var(--muted-foreground)] hidden sm:block">Weight: {check.weight}%</span>
                      <span className="text-xs font-mono font-bold text-[var(--foreground)] w-8 text-right">{check.score}%</span>
                    </div>
                    <div className="h-1.5 bg-[var(--muted)] rounded-full overflow-hidden">
                      <div className="h-full rounded-full transition-all duration-700" style={{
                        width: `${check.score}%`,
                        backgroundColor: check.score >= 80 ? "#16A34A" : check.score >= 60 ? "#D97706" : "#DC2626",
                      }} />
                    </div>
                    <p className="text-xs text-[var(--muted-foreground)] mt-0.5">{check.note}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className={`flex items-start gap-2 p-3 rounded-lg border ${threshold.bg} ${threshold.border}`}>
              <Info size={13} className={`${threshold.text} mt-0.5 shrink-0`} />
              <p className="text-xs text-[var(--muted-foreground)]">
                This is NIECP-AI's guidance score and is <strong>not</strong> an official government acceptance score.
                The final decision rests with the relevant government authority.
              </p>
            </div>
          </div>

          {/* Missing requirements */}
          {(missing.length > 0 || needsVerification.length > 0) && (
            <div className="bg-white rounded-xl border border-[var(--border)] p-5 mb-5">
              <h3 className="font-display font-semibold text-sm text-[var(--foreground)] mb-4 flex items-center gap-2">
                <AlertTriangle size={15} className="text-amber-600" /> Action Required — Fix Before Applying
              </h3>
              <div className="space-y-3">
                {missing.map((doc) => (
                  <div key={doc.id} className="flex items-start gap-3 p-3 bg-red-50 border border-red-200 rounded-xl">
                    <XCircle size={16} className="text-red-600 mt-0.5 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-red-700">{doc.name}</p>
                      <p className="text-xs text-red-600 mt-0.5">{doc.description}</p>
                      {doc.mandatory && <span className="text-xs font-bold text-red-700">MANDATORY</span>}
                    </div>
                    <div className="shrink-0">
                      <input
                        ref={(el) => { uploadRefs.current[doc.id] = el; }}
                        type="file"
                        accept=".pdf,.docx,.jpg,.jpeg,.png"
                        className="hidden"
                        aria-label={`Upload ${doc.name}`}
                        onChange={(e) => { handleUploadFile(doc.id, doc.name, e.target.files); e.target.value = ""; }}
                      />
                      <button
                        onClick={() => uploadRefs.current[doc.id]?.click()}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-red-600 text-white text-xs font-semibold rounded-lg hover:opacity-90 transition-opacity">
                        <Upload size={11} /> Upload
                      </button>
                    </div>
                  </div>
                ))}
                {needsVerification.map((doc) => (
                  <div key={doc.id} className="flex items-start gap-3 p-3 bg-amber-50 border border-amber-200 rounded-xl">
                    <AlertTriangle size={16} className="text-amber-600 mt-0.5 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-amber-700">{doc.name}</p>
                      <p className="text-xs text-amber-600 mt-0.5">Needs verification — review and confirm</p>
                    </div>
                    <div className="shrink-0">
                      <input
                        ref={(el) => { uploadRefs.current[`verify-${doc.id}`] = el; }}
                        type="file"
                        accept=".pdf,.docx,.jpg,.jpeg,.png"
                        className="hidden"
                        aria-label={`Re-upload ${doc.name} for verification`}
                        onChange={(e) => { handleUploadFile(doc.id, doc.name, e.target.files); e.target.value = ""; }}
                      />
                      <button
                        onClick={() => uploadRefs.current[`verify-${doc.id}`]?.click()}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-600 text-white text-xs font-semibold rounded-lg hover:opacity-90 transition-opacity">
                        <Upload size={11} /> Re-upload
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              {userUploaded.size > 0 && (
                <div className="mt-3 p-2 bg-green-50 border border-green-200 rounded-lg">
                  <p className="text-xs text-green-700">
                    ✓ {userUploaded.size} document{userUploaded.size > 1 ? "s" : ""} uploaded this session.
                    Click <strong>Re-run Check</strong> above to update your readiness score.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Document checklist */}
          <div className="bg-white rounded-xl border border-[var(--border)] p-5 mb-5">
            <h3 className="font-display font-semibold text-sm text-[var(--foreground)] mb-4">Document Checklist</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {approval.requiredDocuments.map((doc) => {
                const uploaded = doc.status === "UPLOADED" || userUploaded.has(doc.id);
                return (
                  <div key={doc.id}
                    className="flex items-center gap-2 text-xs p-2.5 rounded-lg bg-[var(--background)] border border-[var(--border)]">
                    {uploaded ? <CheckCircle2 size={13} className="text-green-600 shrink-0" />
                      : doc.status === "MISSING" ? <XCircle size={13} className="text-red-600 shrink-0" />
                      : <AlertTriangle size={13} className="text-amber-600 shrink-0" />}
                    <span className={`flex-1 ${!uploaded && doc.status === "MISSING" ? "text-red-700 font-medium" : "text-[var(--foreground)]"}`}>
                      {doc.name}{doc.mandatory ? " *" : ""}
                    </span>
                    <span className={`text-xs font-medium shrink-0 ${uploaded ? "text-green-600" : doc.status === "MISSING" ? "text-red-600" : "text-amber-600"}`}>
                      {uploaded ? "✓ Uploaded" : doc.status === "MISSING" ? "Missing" : "⚠ Review"}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* GET APPROVAL CTA */}
          <div className={`rounded-xl border p-5 ${canProceed ? "bg-green-50 border-green-200" : "bg-red-50 border-red-200"}`}>
            {canProceed ? (
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <CheckCircle2 size={18} className="text-green-600" />
                  <h3 className="font-display font-semibold text-green-700">Application is {threshold.label}</h3>
                </div>
                <p className="text-sm text-green-700 mb-4">
                  Your readiness score is <strong>{overall}%</strong>. You may proceed to the official government portal.
                  Completing remaining items before applying is strongly recommended.
                </p>
                {portal && (
                  <div className="bg-white border border-green-200 rounded-xl p-4 mb-4 flex flex-col sm:flex-row items-start sm:items-center gap-3">
                    <ShieldCheck size={16} className="text-green-600 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-[var(--foreground)]">{portal.name}</p>
                      <p className="text-xs text-[var(--muted-foreground)]">{portal.department}</p>
                      <VerificationBadge status={portal.verificationStatus} />
                    </div>
                    <div className="flex flex-col items-start sm:items-end gap-1 shrink-0">
                      <span className="text-xs font-mono text-[var(--primary)] bg-blue-50 px-2 py-1 rounded">{portal.integrationMode}</span>
                      <span className="text-xs text-[var(--muted-foreground)]">Integration Mode</span>
                    </div>
                  </div>
                )}
                <button onClick={() => setShowModal(true)}
                  className="flex items-center gap-2 px-6 py-3 bg-green-600 text-white font-semibold rounded-xl hover:opacity-90 transition-opacity">
                  <ExternalLink size={16} /> Get Approval — Continue to Official Portal
                </button>
              </div>
            ) : (
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <XCircle size={18} className="text-red-600" />
                  <h3 className="font-display font-semibold text-red-700">Application Not Ready</h3>
                </div>
                <p className="text-sm text-red-700 mb-2">
                  Your readiness score is <strong>{overall}%</strong>. Please fix the items below before proceeding to the government portal.
                </p>
                {missing.length > 0 && (
                  <div className="mb-4">
                    <p className="text-xs font-semibold text-red-700 mb-1">Missing:</p>
                    {missing.map((d) => (
                      <p key={d.id} className="text-xs text-red-700">• {d.name}{d.mandatory ? " (mandatory)" : ""}</p>
                    ))}
                  </div>
                )}
                <button onClick={() => navigate("/documents")}
                  className="flex items-center gap-2 px-5 py-2.5 bg-red-600 text-white text-sm font-semibold rounded-xl hover:opacity-90 transition-opacity">
                  <Upload size={14} /> Fix Requirements
                </button>
              </div>
            )}
          </div>

          <p className="text-xs text-center text-[var(--muted-foreground)] mt-4">
            NIECP-AI guidance score only. Not an official government evaluation.
            Source: {approval.provenance.sourceName} · {approval.provenance.verificationStatus}
          </p>
        </>
      )}

      {!validated && !validating && (
        <div className="bg-white rounded-xl border border-[var(--border)] p-8 sm:p-10 text-center">
          <ShieldCheck size={32} className="text-[var(--muted-foreground)] mx-auto mb-3" />
          <h3 className="font-display font-semibold text-[var(--foreground)] mb-2">Run a Readiness Check</h3>
          <p className="text-sm text-[var(--muted-foreground)] max-w-md mx-auto mb-5">
            Before applying on the official government portal, NIECP-AI will validate your eligibility, documents,
            compliance status, and business data to calculate your application readiness score.
          </p>
          <div className="flex flex-wrap justify-center gap-3 mb-5 text-xs text-[var(--muted-foreground)]">
            {["Eligibility (25%)", "Documents (30%)", "Business Data (15%)", "Compliance (20%)", "App Data (10%)"].map((item) => (
              <span key={item} className="px-3 py-1.5 bg-[var(--muted)] rounded-lg">{item}</span>
            ))}
          </div>
          <button onClick={runValidation}
            className="px-8 py-3 bg-[var(--primary)] text-white font-semibold rounded-xl hover:opacity-90 transition-opacity">
            Run Readiness Check
          </button>
        </div>
      )}

      {showModal && portal && (
        <PortalRedirectModal
          portal={portal}
          approvalName={approval.name}
          onConfirm={() => {
            setShowModal(false);
            window.open(portal.officialUrl, "_blank", "noopener,noreferrer");
          }}
          onCancel={() => setShowModal(false)}
        />
      )}
    </div>
  );
}
