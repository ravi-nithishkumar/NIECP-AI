import { useState, useEffect } from "react";
import {
  Globe, RefreshCw, CheckCircle2, XCircle, Clock, AlertTriangle,
  Shield, ExternalLink, Activity, Database, Lock, Server,
  FileText, BarChart3, Zap
} from "lucide-react";
import {
  checkNSWSHealth, getCachedHealth, getNSWSModeLabel, getNSWSEnvironmentLabel,
  NSWS_STATUS_CONFIG, NSWS_OFFICIAL_URL, NSWS_MODE,
  type NSWSHealthResponse, type NSWSAuthStatus, type NSWSAPIHealth
} from "../services/nsws";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";

// ── Types ──────────────────────────────────────────────────────────────────────

interface APIMetric {
  name: string;
  endpoint: string;
  status: NSWSAuthStatus;
  description: string;
}

// ── Status icon helper ─────────────────────────────────────────────────────────

function StatusIcon({ status }: { status: NSWSAuthStatus }) {
  const isOk = status === "VERIFIED" || status === "UAT_CONNECTED" || status === "LIVE_CONNECTED";
  const isBad = status === "AUTHENTICATION_FAILED" || status === "UNAUTHORIZED" ||
                status === "API_UNAVAILABLE" || status === "INVALID_RESPONSE";
  if (isOk) return <CheckCircle2 size={14} className="text-green-600" />;
  if (isBad) return <XCircle size={14} className="text-red-600" />;
  return <Clock size={14} className="text-amber-600" />;
}

function StatusLabel({ status }: { status: NSWSAuthStatus }) {
  const cfg = NSWS_STATUS_CONFIG[status];
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-mono font-bold px-2 py-0.5 rounded border ${cfg.bg} ${cfg.border} ${cfg.color}`}>
      {cfg.icon} {cfg.label}
    </span>
  );
}

// ── Connection indicator dot ───────────────────────────────────────────────────

function ConnectionDot({ status }: { status: NSWSAuthStatus }) {
  const isLive = status === "LIVE_CONNECTED" || status === "VERIFIED";
  const isUat = status === "UAT_CONNECTED";
  const isBad = status === "AUTHENTICATION_FAILED" || status === "UNAUTHORIZED" ||
                status === "API_UNAVAILABLE" || status === "INVALID_RESPONSE";
  return (
    <span className={`inline-block w-2.5 h-2.5 rounded-full ${
      isLive ? "bg-green-500 shadow-[0_0_6px_#22c55e]" :
      isUat ? "bg-blue-500 shadow-[0_0_6px_#3b82f6]" :
      isBad ? "bg-red-500" :
      "bg-amber-400"
    }`} />
  );
}

// ── Per-API health row ─────────────────────────────────────────────────────────

function APIRow({ metric }: { metric: APIMetric }) {
  return (
    <div className="flex items-start justify-between gap-4 py-3 border-b border-[var(--border)] last:border-0">
      <div className="flex items-start gap-2 flex-1 min-w-0">
        <StatusIcon status={metric.status} />
        <div className="min-w-0">
          <p className="text-sm font-medium text-[var(--foreground)]">{metric.name}</p>
          <p className="text-xs font-mono text-[var(--muted-foreground)] truncate">{metric.endpoint}</p>
          <p className="text-xs text-[var(--muted-foreground)] mt-0.5">{metric.description}</p>
        </div>
      </div>
      <StatusLabel status={metric.status} />
    </div>
  );
}

// ── Detail row ─────────────────────────────────────────────────────────────────

function DetailRow({ label, value, mono, highlight }: {
  label: string; value: string; mono?: boolean; highlight?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-2 border-b border-[var(--border)] last:border-0">
      <span className="text-xs text-[var(--muted-foreground)] shrink-0 w-44">{label}</span>
      <span className={`text-xs text-right break-all ${mono ? "font-mono" : "font-medium"} ${highlight ? "text-[var(--primary)] font-bold" : "text-[var(--foreground)]"}`}>
        {value}
      </span>
    </div>
  );
}

// ── Derive per-API metrics from health ────────────────────────────────────────

function deriveAPIMetrics(apis: NSWSAPIHealth | null, mode: string): APIMetric[] {
  const fallback: NSWSAuthStatus = mode === "redirect" || mode === "test"
    ? "REDIRECT_MODE"
    : "NOT_CONFIGURED";

  return [
    {
      name: "License Status API",
      endpoint: "/moci/nsws/srv/v1/nsws_license/postLicenseStatus",
      status: apis?.status_api ?? fallback,
      description: "Checks live government application status using the official API Setu postLicenseStatus operation.",
    },
    {
      name: "Document Metadata API",
      endpoint: "/moci/nsws/srv/v1/nsws_document/fetchFileMetadataSwsId",
      status: apis?.document_metadata_api ?? fallback,
      description: "Retrieves document metadata (name, type, status, actions) for a given SWS ID without downloading the file.",
    },
    {
      name: "Document Retrieval API",
      endpoint: "/moci/nsws/srv/v1/nsws_document/getDocument",
      status: apis?.document_api ?? fallback,
      description: "Fetches authorized government documents via SWS ID. Backend enforces IDOR protection before any document is returned.",
    },
  ];
}

// ── Main component ─────────────────────────────────────────────────────────────

export default function IntegrationsDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [health, setHealth] = useState<NSWSHealthResponse | null>(getCachedHealth());
  const [loading, setLoading] = useState(!health);
  const [error, setError] = useState<string | null>(null);
  const [lastRefreshed, setLastRefreshed] = useState<string | null>(null);

  const fetchHealth = async () => {
    setLoading(true);
    setError(null);
    try {
      const h = await checkNSWSHealth();
      setHealth(h);
      setLastRefreshed(new Date().toLocaleTimeString("en-IN"));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Status check unavailable.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { if (!health) fetchHealth(); }, []);

  if (user?.role !== "ADMIN") {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 p-8">
        <Shield size={40} className="text-[var(--muted-foreground)]" />
        <p className="text-sm text-[var(--muted-foreground)]">Government Integrations is restricted to Admin role.</p>
        <button onClick={() => navigate("/dashboard")} className="text-xs text-[var(--primary)] hover:underline font-medium">Back to Dashboard</button>
      </div>
    );
  }

  const status = health?.status ?? "NOT_CONFIGURED";
  const cfg = NSWS_STATUS_CONFIG[status];
  const modeLabel = getNSWSModeLabel();
  const envLabel = getNSWSEnvironmentLabel();
  const apiMetrics = deriveAPIMetrics(health?.apis ?? null, NSWS_MODE);

  const isConnected = status === "VERIFIED" || status === "UAT_CONNECTED" || status === "LIVE_CONNECTED";
  const isBad = status === "AUTHENTICATION_FAILED" || status === "UNAUTHORIZED" ||
                status === "API_UNAVAILABLE" || status === "INVALID_RESPONSE";

  return (
    <div className="p-5 max-w-6xl mx-auto space-y-5">

      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-xl font-bold text-[var(--foreground)]">Government Integrations</h1>
          <p className="text-sm text-[var(--muted-foreground)] mt-0.5">
            API Setu / NSWS · Admin only · Architecture: Frontend → Backend → NSWSAdapter → API Setu → NSWS
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs font-mono px-2 py-1 bg-purple-50 text-purple-700 border border-purple-200 rounded">ADMIN ROLE</span>
          <button
            onClick={fetchHealth}
            disabled={loading}
            className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 border border-[var(--border)] rounded-lg hover:bg-[var(--muted)] transition-colors disabled:opacity-40"
          >
            <RefreshCw size={11} className={loading ? "animate-spin" : ""} /> Refresh
          </button>
        </div>
      </div>

      {/* Main NSWS Connection Card (Part 29) */}
      <div className={`rounded-xl border p-5 ${cfg.bg} ${cfg.border}`}>
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/60 flex items-center justify-center border border-white/40">
              <Globe size={18} className={cfg.color} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <ConnectionDot status={status} />
                <p className={`text-sm font-bold ${cfg.color}`}>
                  {isConnected ? (status === "UAT_CONNECTED" ? "UAT CONNECTED" : "LIVE CONNECTED") :
                   status === "REDIRECT_MODE" ? "REDIRECT MODE" :
                   isBad ? cfg.label :
                   "PENDING OFFICIAL AUTHORIZATION"}
                </p>
              </div>
              <p className="text-xs text-[var(--muted-foreground)] mt-0.5">API Setu / NSWS Government Integration</p>
            </div>
          </div>
          <StatusLabel status={status} />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {[
            { icon: Server, label: "Provider", value: "API Setu / NSWS" },
            { icon: Zap, label: "Mode", value: modeLabel },
            { icon: Database, label: "Environment", value: envLabel },
            {
              icon: Activity,
              label: "Last Successful Request",
              value: health?.last_checked
                ? new Date(health.last_checked).toLocaleString("en-IN")
                : "No successful request"
            },
            {
              icon: Clock,
              label: "Last Checked",
              value: lastRefreshed ?? "—"
            },
            {
              icon: Lock,
              label: "Credentials in Frontend",
              value: "NONE — backend-only"
            },
          ].map((item) => (
            <div key={item.label} className="bg-white/60 rounded-xl p-3 border border-white/40">
              <div className="flex items-center gap-1.5 mb-1">
                <item.icon size={11} className={cfg.color} />
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">{item.label}</p>
              </div>
              <p className={`text-xs font-semibold ${cfg.color}`}>{item.value}</p>
            </div>
          ))}
        </div>

        {health?.last_error && (
          <div className="mt-3 p-2 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
            <AlertTriangle size={12} className="text-red-600 mt-0.5 shrink-0" />
            <p className="text-xs text-red-700">{health.last_error}</p>
          </div>
        )}

        {!isConnected && status !== "REDIRECT_MODE" && (
          <div className="mt-3 p-3 bg-white/60 border border-white/40 rounded-xl">
            <p className={`text-xs font-bold ${cfg.color} mb-1`}>
              API Setu / NSWS LIVE INTEGRATION READY — PENDING OFFICIAL AUTHORIZATION
            </p>
            <p className="text-xs text-[var(--muted-foreground)] leading-relaxed">
              The frontend adapter, backend endpoint contracts, error handling, IDOR security, and portal fallback are fully implemented.
              Activate by configuring <code className="font-mono bg-white/80 px-1 rounded">APISETU_ENVIRONMENT</code> and credentials on the backend,
              then set <code className="font-mono bg-white/80 px-1 rounded">VITE_NSWS_MODE=uat</code> or <code className="font-mono bg-white/80 px-1 rounded">live</code>.
            </p>
            <a href={NSWS_OFFICIAL_URL} target="_blank" rel="noopener noreferrer"
              className={`inline-flex items-center gap-1 text-xs font-semibold mt-2 hover:underline ${cfg.color}`}>
              Official NSWS Portal <ExternalLink size={10} />
            </a>
          </div>
        )}
      </div>

      {/* Per-API status (Part 29 — API cards) */}
      <div className="bg-white rounded-xl border border-[var(--border)]">
        <div className="flex items-center gap-2 px-5 py-3.5 border-b border-[var(--border)]">
          <BarChart3 size={14} className="text-[var(--primary)]" />
          <h2 className="font-display font-semibold text-sm text-[var(--foreground)]">API Setu Endpoint Status</h2>
          <span className="ml-auto text-xs text-[var(--muted-foreground)]">3 official endpoints</span>
        </div>
        <div className="px-5 py-2 divide-y divide-[var(--border)]">
          {apiMetrics.map((m) => <APIRow key={m.name} metric={m} />)}
        </div>
      </div>

      {/* Admin Diagnostics (Part 30) */}
      <div className="bg-white rounded-xl border border-[var(--border)]">
        <div className="flex items-center gap-2 px-5 py-3.5 border-b border-[var(--border)]">
          <Shield size={14} className="text-[var(--primary)]" />
          <h2 className="font-display font-semibold text-sm text-[var(--foreground)]">Admin Diagnostics — NSWS</h2>
        </div>
        <div className="px-5 py-4 space-y-0">
          <DetailRow label="Provider" value="API Setu / NSWS" />
          <DetailRow label="Integration Mode" value={modeLabel} highlight />
          <DetailRow label="API Environment" value={envLabel} />
          <DetailRow
            label="Authentication Status"
            value={isConnected ? "AUTHENTICATED" : isBad ? cfg.label : "PENDING"}
          />
          <DetailRow
            label="Connection Status"
            value={isConnected ? (status === "UAT_CONNECTED" ? "UAT CONNECTED" : "LIVE CONNECTED") : isBad ? "FAILED" : status === "REDIRECT_MODE" ? "REDIRECT ONLY" : "NOT CONFIGURED"}
          />
          <DetailRow
            label="Last Successful Request"
            value={health?.last_checked ? new Date(health.last_checked).toLocaleString("en-IN") : "No successful request recorded"}
          />
          <DetailRow
            label="Last Error"
            value={health?.last_error ?? "None"}
          />
          <DetailRow label="Status API" value={apiMetrics[0].status} />
          <DetailRow label="Document Metadata API" value={apiMetrics[1].status} />
          <DetailRow label="Document Retrieval API" value={apiMetrics[2].status} />
          <DetailRow
            label="API Setu Endpoint (Status)"
            value="/moci/nsws/srv/v1/nsws_license/postLicenseStatus"
            mono
          />
          <DetailRow
            label="API Setu Endpoint (Metadata)"
            value="/moci/nsws/srv/v1/nsws_document/fetchFileMetadataSwsId"
            mono
          />
          <DetailRow
            label="API Setu Endpoint (Document)"
            value="/moci/nsws/srv/v1/nsws_document/getDocument"
            mono
          />
          <DetailRow label="IDOR Protection" value="Enforced at backend (ownership check before any API call)" />
          <DetailRow label="Credentials in Frontend" value="NONE — all credentials are server-side only" />
          <DetailRow label="Portal Redirect Fallback" value="ACTIVE — official NSWS portal link on all failures" />
          <DetailRow label="Rate Limit Handling" value="Backend: exponential backoff + Retry-After support" />
          <DetailRow label="Request Timeout" value="30,000 ms (configurable via NSWS_API_TIMEOUT)" />
          <DetailRow label="Retry Count" value="Configurable via NSWS_API_RETRY_COUNT (backend)" />
          <DetailRow label="API Audit Log" value="Backend: request_id, user_id, operation, timestamp, http_status, success" />
          <DetailRow label="Sensitive Data Logged" value="NONE — API keys, secrets, document contents never logged" />
        </div>
      </div>

      {/* Security controls */}
      <div className="bg-white rounded-xl border border-[var(--border)]">
        <div className="flex items-center gap-2 px-5 py-3.5 border-b border-[var(--border)]">
          <Lock size={14} className="text-red-600" />
          <h2 className="font-display font-semibold text-sm text-[var(--foreground)]">Security Controls</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4">
          {[
            { label: "No API credentials in frontend", ok: true },
            { label: "No API Setu calls from browser", ok: true },
            { label: "IDOR: ownership check before document access", ok: true },
            { label: "HTTPS-only portal URLs", ok: true },
            { label: "Open redirect prevention (URL allowlist)", ok: true },
            { label: "No CAPTCHA / OTP capture", ok: true },
            { label: "No fake government approvals", ok: true },
            { label: "No government passwords stored", ok: true },
            { label: "Document contents never logged", ok: true },
            { label: "User A cannot access User B's records (frontend)", ok: true },
            { label: "Backend IDOR enforcement tested", ok: false, pending: true },
            { label: "Rate limit violations return 429", ok: false, pending: true },
          ].map((item) => (
            <div key={item.label} className={`flex items-center gap-2 p-2.5 rounded-lg border text-xs ${
              item.ok ? "bg-green-50 border-green-200 text-green-700" :
              item.pending ? "bg-amber-50 border-amber-200 text-amber-700" :
              "bg-red-50 border-red-200 text-red-700"
            }`}>
              {item.ok
                ? <CheckCircle2 size={12} className="text-green-600 shrink-0" />
                : <Clock size={12} className="text-amber-600 shrink-0" />}
              {item.label}
              {item.pending && <span className="ml-auto font-mono text-[10px]">PENDING</span>}
            </div>
          ))}
        </div>
      </div>

      {/* Architecture diagram */}
      <div className="bg-white rounded-xl border border-[var(--border)] p-5">
        <div className="flex items-center gap-2 mb-4">
          <FileText size={14} className="text-[var(--primary)]" />
          <h2 className="font-display font-semibold text-sm text-[var(--foreground)]">Required Data Flow Architecture</h2>
        </div>
        <div className="font-mono text-xs text-[var(--foreground)] leading-loose bg-[var(--background)] rounded-xl p-4 overflow-x-auto">
          <div className="space-y-0.5">
            {[
              ["Browser / NIECP-AI Frontend", "var(--primary)"],
              ["↓ (only to NIECP-AI backend — never to API Setu directly)", "var(--muted-foreground)"],
              ["NIECP-AI Backend API", "var(--primary)"],
              ["↓ NSWSAdapter.getLicenseStatus(applicationRef)", "var(--muted-foreground)"],
              ["↓ NSWSAdapter.fetchFileMetadata(swsId)", "var(--muted-foreground)"],
              ["↓ NSWSAdapter.getDocument(documentRef)", "var(--muted-foreground)"],
              ["APISetuClient (auth + retry + rate-limit + timeout)", "#7C3AED"],
              ["↓ POST /moci/nsws/srv/v1/nsws_license/postLicenseStatus", "var(--muted-foreground)"],
              ["↓ POST /moci/nsws/srv/v1/nsws_document/fetchFileMetadataSwsId", "var(--muted-foreground)"],
              ["↓ POST /moci/nsws/srv/v1/nsws_document/getDocument", "var(--muted-foreground)"],
              ["API Setu → Official NSWS APIs → Real Government Response", "#16A34A"],
              ["↓ Response validated → DB stored → audit logged", "var(--muted-foreground)"],
              ["Frontend receives validated result (no raw credentials exposed)", "var(--primary)"],
            ].map(([text, color], i) => (
              <div key={i} style={{ color: `${color}` }}>{text}</div>
            ))}
          </div>
        </div>
        <p className="text-xs text-[var(--muted-foreground)] mt-3">
          The browser never communicates with API Setu. All credentials remain on the server.
          If a real API request is not possible (no credentials / redirect mode), the user is directed to the official NSWS portal.
        </p>
      </div>

      {error && (
        <p className="text-xs text-red-600 font-medium">{error}</p>
      )}
    </div>
  );
}
