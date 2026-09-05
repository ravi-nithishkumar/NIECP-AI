import { ExternalLink, Shield, X, AlertTriangle, Ban } from "lucide-react";
import type { GovernmentPortal } from "../types";
import { DEMO_PORTALS } from "../data/demo";

interface Props {
  portal: GovernmentPortal;
  approvalName: string;
  onConfirm: () => void;
  onCancel: () => void;
}

// Allowlist of verified official government domains — only these may be redirected to.
// Derived statically from DEMO_PORTALS; any URL outside this set is blocked.
const ALLOWED_GOV_DOMAINS: ReadonlySet<string> = new Set(
  DEMO_PORTALS.map((p) => {
    try {
      return new URL(p.officialUrl).hostname;
    } catch {
      return "";
    }
  }).filter(Boolean)
);

function validateRedirectUrl(url: string): { allowed: boolean; reason?: string } {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return { allowed: false, reason: "The portal URL is malformed and cannot be verified." };
  }
  if (parsed.protocol !== "https:") {
    return { allowed: false, reason: "Only HTTPS connections to official government portals are permitted." };
  }
  if (!ALLOWED_GOV_DOMAINS.has(parsed.hostname)) {
    return {
      allowed: false,
      reason: `"${parsed.hostname}" is not in the verified official government portal registry. Redirect blocked to prevent open redirect attacks.`,
    };
  }
  return { allowed: true };
}

export default function PortalRedirectModal({ portal, approvalName, onConfirm, onCancel }: Props) {
  const validation = validateRedirectUrl(portal.officialUrl);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl border border-[var(--border)] w-full max-w-md mx-4 p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${validation.allowed ? "bg-blue-50" : "bg-red-50"}`}>
              {validation.allowed
                ? <ExternalLink size={18} className="text-[var(--primary)]" />
                : <Ban size={18} className="text-red-600" />}
            </div>
            <div>
              <h2 className="font-display font-semibold text-[var(--foreground)]">
                {validation.allowed ? "Leaving NIECP-AI" : "Redirect Blocked"}
              </h2>
              <p className="text-xs text-[var(--muted-foreground)]">External Government Portal</p>
            </div>
          </div>
          <button onClick={onCancel} className="text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors">
            <X size={18} />
          </button>
        </div>

        {!validation.allowed ? (
          <>
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-4">
              <div className="flex items-start gap-2">
                <Ban size={14} className="text-red-600 mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-red-700 mb-1">Security: Open Redirect Prevented</p>
                  <p className="text-xs text-red-700">{validation.reason}</p>
                </div>
              </div>
            </div>
            <div className="mb-5 p-3 bg-amber-50 rounded-lg border border-amber-200">
              <p className="text-xs text-amber-700">
                NIECP-AI only redirects to domains in the verified official government portal registry.
                Contact the platform administrator if this portal should be added.
              </p>
            </div>
            <button
              onClick={onCancel}
              className="w-full px-4 py-2.5 text-sm font-medium border border-[var(--border)] rounded-lg text-[var(--foreground)] hover:bg-[var(--muted)] transition-colors"
            >
              Close
            </button>
          </>
        ) : (
          <>
            <div className="bg-[var(--secondary)] rounded-xl p-4 mb-4">
              <p className="text-sm text-[var(--foreground)]">
                You are about to leave NIECP-AI and continue your application for{" "}
                <strong>{approvalName}</strong> on the official government portal.
              </p>
            </div>

            <div className="border border-[var(--border)] rounded-xl p-4 mb-4 space-y-2">
              <div className="flex items-center gap-2">
                <Shield size={14} className="text-green-600" />
                <span className="text-xs font-medium text-green-700">Verified Official Portal</span>
              </div>
              <p className="text-sm font-semibold text-[var(--foreground)]">{portal.name}</p>
              <p className="text-xs text-[var(--muted-foreground)]">{portal.department}</p>
              <p className="text-xs font-mono text-[var(--primary)] break-all">{portal.officialUrl}</p>
              <p className="text-xs text-[var(--muted-foreground)]">Last verified: {portal.lastVerifiedAt}</p>
            </div>

            <div className="flex items-start gap-2 mb-5 p-3 bg-amber-50 rounded-lg border border-amber-200">
              <AlertTriangle size={14} className="text-amber-600 mt-0.5 shrink-0" />
              <p className="text-xs text-amber-700">
                NIECP-AI does not issue government approvals. You are proceeding to the official government portal. The final regulatory decision rests with the relevant authority.
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={onCancel}
                className="flex-1 px-4 py-2.5 text-sm font-medium border border-[var(--border)] rounded-lg text-[var(--foreground)] hover:bg-[var(--muted)] transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={onConfirm}
                className="flex-1 px-4 py-2.5 text-sm font-semibold bg-[var(--primary)] text-white rounded-lg hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
              >
                <ExternalLink size={14} />
                Continue to Official Portal
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
