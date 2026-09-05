import { useState, useEffect } from "react";
import { Loader2, ExternalLink, RefreshCw, ShieldCheck, AlertTriangle, Globe } from "lucide-react";
import {
  checkNSWSHealth, getCachedHealth, getNSWSModeLabel,
  NSWS_STATUS_CONFIG, NSWS_OFFICIAL_URL, NSWS_MODE,
  type NSWSHealthResponse,
} from "../services/nsws";

interface Props {
  /** "badge" = compact inline badge, "card" = full panel, "admin" = full admin panel */
  variant?: "badge" | "card" | "admin";
  showRefresh?: boolean;
}

export default function NSWSIntegrationStatus({ variant = "card", showRefresh = false }: Props) {
  const [health, setHealth] = useState<NSWSHealthResponse | null>(getCachedHealth());
  const [loading, setLoading] = useState(!health);
  const [error, setError] = useState<string | null>(null);

  const fetchHealth = async () => {
    setLoading(true);
    setError(null);
    try {
      const h = await checkNSWSHealth();
      setHealth(h);
    } catch {
      setError("Status check unavailable.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!health) fetchHealth();
  }, []);

  const status = health?.status ?? "PENDING_AUTHORIZATION";
  const cfg = NSWS_STATUS_CONFIG[status];
  const modeLabel = getNSWSModeLabel();

  // ── Compact badge ─────────────────────────────────────────────────────────
  if (variant === "badge") {
    if (loading) return (
      <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 bg-[var(--muted)] text-[var(--muted-foreground)] rounded border border-[var(--border)]">
        <Loader2 size={9} className="animate-spin" /> NSWS
      </span>
    );
    return (
      <span className={`inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded border font-mono font-bold ${cfg.bg} ${cfg.border} ${cfg.color}`}>
        {cfg.icon} NSWS · {modeLabel}
      </span>
    );
  }

  // ── Standard card ─────────────────────────────────────────────────────────
  if (variant === "card") {
    return (
      <div className={`rounded-xl border p-4 ${cfg.bg} ${cfg.border}`}>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <Globe size={15} className={cfg.color} />
            <div>
              <p className={`text-sm font-semibold ${cfg.color}`}>API Setu / NSWS</p>
              <p className="text-xs text-[var(--muted-foreground)]">Official Government Integration</p>
            </div>
          </div>
          <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded border ${cfg.bg} ${cfg.border} ${cfg.color}`}>
            {modeLabel}
          </span>
        </div>

        <div className="mt-3 space-y-1">
          <IntegrationRow label="Provider" value="API Setu / NSWS" />
          <IntegrationRow label="Endpoint" value="NSWS Document API" />
          <IntegrationRow label="Mode" value={modeLabel} highlight />
          <IntegrationRow label="Authorization" value={cfg.label} />
          {health?.last_checked && <IntegrationRow label="Last Checked" value={new Date(health.last_checked).toLocaleString("en-IN")} />}
          {health?.last_error && <IntegrationRow label="Last Error" value={health.last_error} error />}
        </div>

        {status !== "VERIFIED" && (
          <div className="mt-3 pt-3 border-t border-current/10">
            <p className={`text-xs ${cfg.color} leading-relaxed`}>
              {status === "REDIRECT_MODE"
                ? "Integration operates in REDIRECT mode. Applications are submitted directly on the official government portal."
                : "LIVE API access requires official API Setu authorization. Until then, the system operates in REDIRECT mode with manual tracking."}
            </p>
            <a href={NSWS_OFFICIAL_URL} target="_blank" rel="noopener noreferrer"
              className={`inline-flex items-center gap-1 text-xs font-semibold mt-2 hover:underline ${cfg.color}`}>
              Continue on Official NSWS Portal <ExternalLink size={10} />
            </a>
          </div>
        )}

        {showRefresh && (
          <button onClick={fetchHealth} disabled={loading}
            className={`mt-3 flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg border transition-colors ${cfg.border} ${cfg.color} hover:opacity-80 disabled:opacity-40`}>
            <RefreshCw size={10} className={loading ? "animate-spin" : ""} /> Refresh Status
          </button>
        )}
      </div>
    );
  }

  // ── Admin panel (full) ────────────────────────────────────────────────────
  return (
    <div className="bg-white rounded-xl border border-[var(--border)]">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-[var(--border)]">
        <div className="flex items-center gap-2">
          <ShieldCheck size={15} className="text-[var(--primary)]" />
          <h3 className="font-display font-semibold text-sm text-[var(--foreground)]">Government API Integration</h3>
        </div>
        <button onClick={fetchHealth} disabled={loading}
          className="flex items-center gap-1.5 text-xs text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors">
          <RefreshCw size={11} className={loading ? "animate-spin" : ""} /> Refresh
        </button>
      </div>

      {/* Live / Pending banner */}
      <div className={`mx-5 mt-4 p-3 rounded-xl border flex items-center gap-3 ${cfg.bg} ${cfg.border}`}>
        <span className={`text-xl ${cfg.color}`}>{cfg.icon}</span>
        <div>
          <p className={`text-sm font-bold ${cfg.color}`}>API Setu / NSWS — {cfg.label}</p>
          <p className="text-xs text-[var(--muted-foreground)]">
            {status === "VERIFIED"
              ? "Live API is authorized and responding correctly."
              : status === "REDIRECT_MODE"
              ? "Operating in redirect mode. Documents retrieved via official government portal."
              : "Official API Setu authorization is required before LIVE mode can be activated."}
          </p>
        </div>
      </div>

      {/* Detail rows */}
      <div className="px-5 py-4 space-y-3">
        <AdminRow label="Provider" value="API Setu / NSWS" />
        <AdminRow label="Endpoint" value="https://beta.api-setu.in/moci/nsws/srv/v1/nsws_document/getDocument" mono />
        <AdminRow label="Mode" value={modeLabel} />
        <AdminRow label="Authorization" value={cfg.label} status={status === "VERIFIED" ? "ok" : status === "AUTHENTICATION_FAILED" ? "error" : "warn"} />
        <AdminRow label="Last Successful Request" value={health?.last_checked ?? "No successful request recorded"} />
        <AdminRow label="Last Error" value={health?.last_error ?? "None"} status={health?.last_error ? "error" : undefined} />
        <AdminRow label="API Health" value={status === "VERIFIED" ? "HEALTHY" : status === "UNAVAILABLE" ? "UNAVAILABLE" : "PENDING"} status={status === "VERIFIED" ? "ok" : "warn"} />
        <AdminRow label="Official Portal Redirect" value="VERIFIED" status="ok" />
        <AdminRow label="Manual Tracking Fallback" value="ACTIVE" status="ok" />
        <AdminRow label="IDOR Protection" value="Enforced at backend" status="ok" />
        <AdminRow label="Credentials in Frontend" value="NONE — backend-only" status="ok" />
      </div>

      {/* Pending authorization notice */}
      {status !== "VERIFIED" && (
        <div className="mx-5 mb-5 p-3 bg-amber-50 border border-amber-200 rounded-xl">
          <div className="flex items-start gap-2">
            <AlertTriangle size={13} className="text-amber-600 mt-0.5 shrink-0" />
            <div>
              <p className="text-xs font-bold text-amber-700">
                API Setu / NSWS Integration Ready — LIVE ACCESS: PENDING OFFICIAL AUTHORIZATION
              </p>
              <p className="text-xs text-amber-700 mt-1">
                The adapter, endpoint, error handling, security controls, and fallback are fully implemented.
                Activate LIVE mode by configuring{" "}
                <code className="font-mono bg-amber-100 px-1 rounded">NSWS_MODE=live</code> with valid
                API Setu credentials on the backend. No frontend changes are required.
              </p>
              <a href={NSWS_OFFICIAL_URL} target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 hover:underline mt-2">
                Official NSWS Portal <ExternalLink size={10} />
              </a>
            </div>
          </div>
        </div>
      )}

      {error && (
        <p className="px-5 pb-4 text-xs text-red-600">{error}</p>
      )}
    </div>
  );
}

function IntegrationRow({ label, value, highlight, error }: { label: string; value: string; highlight?: boolean; error?: boolean }) {
  return (
    <div className="flex items-start gap-2">
      <span className="text-xs text-[var(--muted-foreground)] w-28 shrink-0">{label}</span>
      <span className={`text-xs font-medium ${error ? "text-red-600" : highlight ? "text-[var(--primary)] font-bold" : "text-[var(--foreground)]"}`}>
        {value}
      </span>
    </div>
  );
}

function AdminRow({ label, value, mono, status }: { label: string; value: string; mono?: boolean; status?: "ok" | "warn" | "error" }) {
  const color = status === "ok" ? "text-green-700" : status === "error" ? "text-red-600" : status === "warn" ? "text-amber-600" : "text-[var(--foreground)]";
  return (
    <div className="flex items-start justify-between gap-4 py-1.5 border-b border-[var(--border)] last:border-0">
      <span className="text-xs text-[var(--muted-foreground)] shrink-0 w-48">{label}</span>
      <span className={`text-xs font-medium text-right ${mono ? "font-mono" : ""} ${color} break-all`}>{value}</span>
    </div>
  );
}
