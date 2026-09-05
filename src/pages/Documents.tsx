import { useState, useRef } from "react";
import { FolderOpen, Upload, CheckCircle2, AlertTriangle, XCircle, FileText, Info, Trash2, Download, Eye, ExternalLink } from "lucide-react";
import { DEMO_DOCUMENTS } from "../data/demo";
import { useToast } from "../components/Toast";
import NSWSIntegrationStatus from "../components/NSWSIntegrationStatus";
import { NSWS_OFFICIAL_URL } from "../services/nsws";
import type { Document } from "../types";

interface UploadedFile {
  id: string;
  name: string;
  size: number;
  type: string;
  uploadedAt: string;
  status: "VALID";
}

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function DocIcon() {
  return (
    <div className="w-10 h-10 rounded-lg bg-[var(--secondary)] flex items-center justify-center shrink-0">
      <FileText size={18} className="text-[var(--primary)]" />
    </div>
  );
}

function StatusIcon({ status }: { status: Document["status"] | "VALID" }) {
  if (status === "VALID") return <CheckCircle2 size={14} className="text-green-600" />;
  if (status === "EXPIRING") return <AlertTriangle size={14} className="text-amber-600" />;
  if (status === "EXPIRED") return <XCircle size={14} className="text-red-600" />;
  return <Info size={14} className="text-[var(--muted-foreground)]" />;
}

const MISSING_DOCS = [
  { name: "E-Waste Management Plan", approval: "E-Waste Authorization", reason: "Required by E-Waste (Management) Rules 2022" },
  { name: "Authorized Recycler Agreement", approval: "E-Waste Authorization", reason: "Agreement with TNPCB-authorized recycler required" },
  { name: "ETP/STP Details", approval: "Consent to Establish", reason: "Effluent treatment plant details required by TNPCB" },
];

const ALLOWED_TYPES = ["application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "image/jpeg", "image/jpg", "image/png"];
const MAX_SIZE_MB = 10;

export default function Documents() {
  const { toast } = useToast();
  const [dragging, setDragging] = useState(false);
  const [selected, setSelected] = useState<Document | null>(null);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [resolvedMissing, setResolvedMissing] = useState<Set<string>>(new Set());
  const fileInputRef = useRef<HTMLInputElement>(null);
  const missingInputRef = useRef<HTMLInputElement>(null);
  const [pendingMissingDoc, setPendingMissingDoc] = useState<string | null>(null);

  const processFiles = (files: FileList | File[], forDoc?: string) => {
    const newUploads: UploadedFile[] = [];
    const errors: string[] = [];

    Array.from(files).forEach((file) => {
      if (!ALLOWED_TYPES.includes(file.type)) {
        errors.push(`${file.name}: Unsupported file type. Use PDF, DOCX, JPG, or PNG.`);
        return;
      }
      if (file.size > MAX_SIZE_MB * 1024 * 1024) {
        errors.push(`${file.name}: File exceeds 10 MB limit.`);
        return;
      }
      newUploads.push({
        id: `upload-${Date.now()}-${Math.random()}`,
        name: file.name,
        size: file.size,
        type: file.type.includes("pdf") ? "PDF" : file.type.includes("doc") ? "DOCX" : "Image",
        uploadedAt: new Date().toISOString().split("T")[0],
        status: "VALID",
      });
    });

    if (errors.length > 0) {
      toast("error", "Upload error", errors[0]);
    }

    if (newUploads.length > 0) {
      setUploadedFiles((f) => [...f, ...newUploads]);
      if (forDoc) {
        setResolvedMissing((s) => new Set([...s, forDoc]));
        toast("success", "Document uploaded", `${forDoc} has been recorded. Update readiness to reflect this change.`);
      } else {
        toast("success", `${newUploads.length} file${newUploads.length > 1 ? "s" : ""} uploaded`, "Documents saved to your profile. No data leaves this browser session in demo mode.");
      }
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    processFiles(e.dataTransfer.files);
  };

  const handleDelete = (id: string) => {
    setUploadedFiles((f) => f.filter((x) => x.id !== id));
    toast("info", "Document removed", "The document has been deleted from your profile.");
  };

  const handleMissingUpload = (docName: string) => {
    setPendingMissingDoc(docName);
    missingInputRef.current?.click();
  };

  const allDocs = [...DEMO_DOCUMENTS];
  const missingCount = MISSING_DOCS.filter((d) => !resolvedMissing.has(d.name)).length;

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center gap-2 mb-6">
        <FolderOpen size={20} className="text-[var(--primary)]" />
        <h1 className="font-display text-2xl font-bold text-[var(--foreground)]">Document Center</h1>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        {[
          { label: "Total Documents", value: allDocs.length + uploadedFiles.length, color: "text-[var(--foreground)]" },
          { label: "Valid", value: allDocs.filter((d) => d.status === "VALID").length + uploadedFiles.length, color: "text-green-600" },
          { label: "Expiring Soon", value: allDocs.filter((d) => d.status === "EXPIRING").length, color: "text-amber-600" },
          { label: "Missing Required", value: missingCount, color: missingCount > 0 ? "text-red-600" : "text-green-600" },
        ].map((m) => (
          <div key={m.label} className="bg-white rounded-xl border border-[var(--border)] p-4 text-center">
            <div className={`text-2xl font-display font-bold ${m.color}`}>{m.value}</div>
            <div className="text-xs text-[var(--muted-foreground)] mt-0.5">{m.label}</div>
          </div>
        ))}
      </div>

      {/* Hidden file inputs */}
      <input ref={fileInputRef} type="file" multiple accept=".pdf,.docx,.jpg,.jpeg,.png" className="hidden"
        onChange={(e) => { if (e.target.files) { processFiles(e.target.files); e.target.value = ""; } }} />
      <input ref={missingInputRef} type="file" accept=".pdf,.docx,.jpg,.jpeg,.png" className="hidden"
        onChange={(e) => { if (e.target.files && pendingMissingDoc) { processFiles(e.target.files, pendingMissingDoc); setPendingMissingDoc(null); e.target.value = ""; } }} />

      {/* Upload zone */}
      <div
        className={`mb-6 border-2 border-dashed rounded-xl p-8 text-center transition-colors cursor-pointer ${dragging ? "border-[var(--primary)] bg-[var(--secondary)]" : "border-[var(--border)] bg-white hover:border-[var(--primary)]/50"}`}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <Upload size={24} className="text-[var(--muted-foreground)] mx-auto mb-3" />
        <p className="text-sm font-medium text-[var(--foreground)] mb-1">Drop files here or click to upload</p>
        <p className="text-xs text-[var(--muted-foreground)]">PDF, DOCX, JPG, JPEG, PNG · Max 10 MB per file</p>
        <button onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
          className="mt-3 px-4 py-2 bg-[var(--primary)] text-white text-sm font-semibold rounded-lg hover:opacity-90 transition-opacity">
          Select Files
        </button>
        <p className="text-xs text-[var(--muted-foreground)] mt-2">
          Demo mode — files are stored in browser memory only and are not sent to any server.
        </p>
      </div>

      {/* Missing documents alert */}
      {missingCount > 0 && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl">
          <p className="text-sm font-semibold text-red-700 mb-2 flex items-center gap-2">
            <XCircle size={14} /> Action Required — Missing Documents ({missingCount})
          </p>
          <div className="space-y-2">
            {MISSING_DOCS.filter((d) => !resolvedMissing.has(d.name)).map((d) => (
              <div key={d.name} className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-red-700">{d.name}</p>
                  <p className="text-xs text-red-600">For: {d.approval} · {d.reason}</p>
                </div>
                <button onClick={() => handleMissingUpload(d.name)}
                  className="flex items-center gap-1 text-xs font-semibold text-red-700 border border-red-300 px-2.5 py-1 rounded-lg hover:bg-red-100 transition-colors shrink-0">
                  <Upload size={10} /> Upload
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {resolvedMissing.size > 0 && (
        <div className="mb-6 p-3 bg-green-50 border border-green-200 rounded-xl">
          <p className="text-xs font-semibold text-green-700">
            ✓ {resolvedMissing.size} previously missing document{resolvedMissing.size > 1 ? "s have" : " has"} been uploaded.
            Re-run Application Readiness to update your score.
          </p>
        </div>
      )}

      {/* Document grid */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3 space-y-4">
          {/* Demo documents */}
          <div>
            <p className="text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider mb-2 flex items-center gap-2">
              Demo Profile Documents
              <span className="px-1.5 py-0.5 bg-amber-50 border border-amber-200 text-amber-700 rounded text-[10px] font-bold">DEMO DATA</span>
            </p>
            <div className="space-y-2">
              {allDocs.map((doc) => (
                <button key={doc.id} onClick={() => setSelected(selected?.id === doc.id ? null : doc)}
                  className={`w-full flex items-center gap-3 p-4 rounded-xl border text-left transition-all ${selected?.id === doc.id ? "border-[var(--primary)] bg-[var(--secondary)]" : "border-[var(--border)] bg-white hover:shadow-sm"}`}>
                  <DocIcon />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-[var(--foreground)] truncate">{doc.name}</p>
                    <p className="text-xs text-[var(--muted-foreground)]">{doc.type} · Uploaded {doc.uploadedAt}</p>
                    {doc.expiryDate && (
                      <p className={`text-xs font-medium ${doc.status === "EXPIRING" ? "text-amber-600" : doc.status === "EXPIRED" ? "text-red-600" : "text-[var(--muted-foreground)]"}`}>
                        Expires: {doc.expiryDate}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {doc.confidenceScore && (
                      <span className="text-xs font-mono text-[var(--muted-foreground)]">{Math.round(doc.confidenceScore * 100)}%</span>
                    )}
                    <StatusIcon status={doc.status} />
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* User-uploaded documents */}
          {uploadedFiles.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider mb-2 flex items-center gap-2">
                Your Uploaded Documents
                <span className="px-1.5 py-0.5 bg-blue-50 border border-blue-200 text-blue-700 rounded text-[10px] font-bold">USER DATA</span>
              </p>
              <div className="space-y-2">
                {uploadedFiles.map((f) => (
                  <div key={f.id} className="flex items-center gap-3 p-4 rounded-xl border border-green-200 bg-green-50">
                    <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center shrink-0">
                      <FileText size={18} className="text-green-700" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-[var(--foreground)] truncate">{f.name}</p>
                      <p className="text-xs text-[var(--muted-foreground)]">{f.type} · {formatSize(f.size)} · Uploaded today</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <CheckCircle2 size={14} className="text-green-600" />
                      <button onClick={() => handleDelete(f.id)}
                        className="p-1 rounded text-[var(--muted-foreground)] hover:text-red-600 hover:bg-red-50 transition-colors"
                        title="Delete document">
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Document detail */}
        <div className="lg:col-span-2">
          {selected ? (
            <div className="bg-white rounded-xl border border-[var(--border)] p-5 sticky top-4">
              <div className="flex items-center gap-2 mb-4">
                <DocIcon />
                <div>
                  <p className="text-sm font-semibold text-[var(--foreground)]">{selected.name}</p>
                  <p className="text-xs text-[var(--muted-foreground)]">{selected.type}</p>
                </div>
              </div>
              <div className="space-y-3 mb-4">
                <div>
                  <p className="text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider mb-1">Status</p>
                  <div className="flex items-center gap-1.5">
                    <StatusIcon status={selected.status} />
                    <span className={`text-sm font-medium ${selected.status === "VALID" ? "text-green-700" : selected.status === "EXPIRING" ? "text-amber-700" : "text-red-700"}`}>
                      {selected.status}
                    </span>
                  </div>
                </div>
                {selected.confidenceScore && (
                  <div>
                    <p className="text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider mb-1">AI Extraction Confidence</p>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-[var(--muted)] rounded-full overflow-hidden">
                        <div className="h-full bg-[var(--primary)] rounded-full" style={{ width: `${selected.confidenceScore * 100}%` }} />
                      </div>
                      <span className="text-xs font-mono">{Math.round(selected.confidenceScore * 100)}%</span>
                    </div>
                    <p className="text-xs text-[var(--muted-foreground)] mt-1">AI extraction — verify against original document.</p>
                  </div>
                )}
              </div>
              {selected.extractedData && (
                <div>
                  <p className="text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider mb-2">
                    Extracted Information <span className="text-[10px] font-bold text-amber-600 border border-amber-200 bg-amber-50 px-1.5 py-0.5 rounded ml-1">DEMO DATA</span>
                  </p>
                  <div className="space-y-2 bg-[var(--background)] rounded-lg p-3">
                    {Object.entries(selected.extractedData).map(([key, value]) => (
                      <div key={key}>
                        <p className="text-xs text-[var(--muted-foreground)] capitalize">{key.replace(/([A-Z])/g, " $1").trim()}</p>
                        <p className="text-xs font-medium text-[var(--foreground)]">{value}</p>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-[var(--muted-foreground)] mt-2">Never alter official government documents.</p>
                </div>
              )}
              <div className="mt-4 space-y-2">
                <button
                  onClick={() => toast("info", "Download unavailable", "File download is not available in demo mode. Access original documents through the official government portal.")}
                  className="w-full flex items-center justify-center gap-2 py-2 border border-[var(--border)] rounded-lg text-xs font-medium text-[var(--foreground)] hover:bg-[var(--muted)] transition-colors">
                  <Download size={12} /> Download Document
                </button>
                <ViewGovDocButton docName={selected.name} />
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-[var(--border)] p-8 text-center">
              <FileText size={24} className="text-[var(--muted-foreground)] mx-auto mb-2" />
              <p className="text-sm text-[var(--muted-foreground)]">Select a document to view details and extracted information</p>
            </div>
          )}

          {/* NSWS integration status */}
          <div className="mt-4">
            <NSWSIntegrationStatus variant="card" />
          </div>
        </div>
      </div>
    </div>
  );
}

function ViewGovDocButton({ docName }: { docName: string }) {
  const { toast } = useToast();
  const [showConfirm, setShowConfirm] = useState(false);

  const handleProceed = () => {
    setShowConfirm(false);
    toast("info", "Redirecting to official NSWS portal", "Opening the official government portal in a new tab.");
    window.open(NSWS_OFFICIAL_URL, "_blank", "noopener,noreferrer");
  };

  return (
    <>
      <button
        onClick={() => setShowConfirm(true)}
        className="w-full flex items-center justify-center gap-2 py-2 border border-[var(--primary)] rounded-lg text-xs font-semibold text-[var(--primary)] hover:bg-[var(--secondary)] transition-colors">
        <Eye size={12} /> View Government Document
      </button>

      {showConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl border border-[var(--border)] w-full max-w-sm mx-4 p-6 shadow-2xl">
            <div className="flex items-center gap-2 mb-3">
              <ExternalLink size={16} className="text-[var(--primary)]" />
              <h3 className="font-display font-semibold text-[var(--foreground)]">Continue to Official Portal</h3>
            </div>
            <p className="text-sm text-[var(--muted-foreground)] mb-3">
              You are leaving NIECP-AI and continuing on the official government portal.
            </p>
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl mb-4">
              <p className="text-xs text-amber-700">
                <strong>API Setu / NSWS Integration Ready</strong><br />
                LIVE ACCESS: PENDING OFFICIAL AUTHORIZATION<br />
                <br />
                Document "{docName}" — retrieval via live API requires authorized API Setu credentials.
                Until then, access documents directly on the official NSWS portal.
              </p>
            </div>
            <p className="text-xs font-mono text-[var(--muted-foreground)] mb-4">
              STATUS SOURCE: OFFICIAL_PORTAL · NSWS_MODE: REDIRECT
            </p>
            <div className="flex gap-3">
              <button onClick={() => setShowConfirm(false)}
                className="flex-1 py-2.5 text-sm font-medium border border-[var(--border)] rounded-lg text-[var(--foreground)] hover:bg-[var(--muted)] transition-colors">
                Cancel
              </button>
              <button onClick={handleProceed}
                className="flex-1 py-2.5 text-sm font-semibold bg-[var(--primary)] text-white rounded-lg hover:opacity-90 transition-opacity flex items-center justify-center gap-1.5">
                <ExternalLink size={13} /> Continue
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
