import { useState } from "react";
import { Landmark, ExternalLink, CheckCircle2, AlertCircle } from "lucide-react";
import { DEMO_SCHEMES, DEMO_PORTALS } from "../data/demo";
import { VerificationBadge, DataStatusBadge } from "../components/StatusBadge";
import PortalRedirectModal from "../components/PortalRedirectModal";
import type { GovernmentPortal } from "../types";

export default function GovernmentSupport() {
  const [redirectPortal, setRedirectPortal] = useState<GovernmentPortal | null>(null);

  const handlePortalClick = (portal: GovernmentPortal) => {
    setRedirectPortal(portal);
  };

  const handleConfirm = () => {
    if (redirectPortal) {
      window.open(redirectPortal.officialUrl, "_blank", "noopener,noreferrer");
      setRedirectPortal(null);
    }
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center gap-2 mb-2">
        <Landmark size={20} className="text-[var(--primary)]" />
        <h1 className="font-display text-2xl font-bold text-[var(--foreground)]">Government Support Finder</h1>
      </div>
      <p className="text-sm text-[var(--muted-foreground)] mb-6">Schemes matched to: ABC Electronics Pvt Ltd · Tamil Nadu · Electronics Manufacturing · ₹5 Cr Investment</p>

      <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg flex gap-2 mb-6">
        <AlertCircle size={14} className="text-amber-600 mt-0.5 shrink-0" />
        <p className="text-xs text-amber-700">
          Scheme matches are indicative based on your business profile. Final eligibility must be confirmed with the relevant government authority.
          All scheme data is marked <strong>DEMO DATA</strong> and must be independently verified.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 mb-10">
        {DEMO_SCHEMES.map((scheme) => (
          <div key={scheme.id} className="bg-white rounded-xl border border-[var(--border)] overflow-hidden hover:shadow-md transition-shadow">
            <div className="flex flex-col sm:flex-row">
              <div className="flex-1 p-5">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <h3 className="font-display font-semibold text-[var(--foreground)]">{scheme.name}</h3>
                  <DataStatusBadge status={scheme.provenance.dataStatus} />
                </div>
                <p className="text-xs text-[var(--muted-foreground)] mb-1">{scheme.authority}</p>
                <p className="text-sm text-[var(--foreground)] mb-3 leading-relaxed">{scheme.description}</p>

                <div className="flex flex-wrap gap-2 mb-3">
                  <span className="text-xs px-2 py-1 bg-[var(--secondary)] text-[var(--primary)] rounded-lg font-medium">{scheme.category}</span>
                  <span className="text-xs px-2 py-1 bg-[var(--muted)] text-[var(--muted-foreground)] rounded-lg">{scheme.benefitType}</span>
                </div>

                {scheme.maxBenefit && (
                  <div className="text-sm font-semibold text-green-700 mb-3">
                    Max Benefit: {scheme.maxBenefit}
                  </div>
                )}

                <div className="mb-3">
                  <p className="text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wider mb-2">Match Reasons</p>
                  <div className="flex flex-wrap gap-x-4 gap-y-1">
                    {scheme.matchReasons.map((r) => (
                      <div key={r} className="flex items-center gap-1.5 text-xs text-[var(--foreground)]">
                        <CheckCircle2 size={12} className="text-green-600 shrink-0" /> {r}
                      </div>
                    ))}
                  </div>
                </div>

                <VerificationBadge status={scheme.provenance.verificationStatus} />
                <p className="text-xs text-[var(--muted-foreground)] mt-1">
                  Source: {scheme.provenance.sourceName} · Verified {scheme.provenance.lastVerifiedAt}
                </p>

                <div className="mt-3 p-2 bg-blue-50 border border-blue-100 rounded text-xs text-blue-700">
                  Potential match. Final eligibility must be confirmed with the relevant government authority.
                </div>
              </div>

              {/* Match score */}
              <div className="sm:w-32 bg-[var(--background)] flex flex-col items-center justify-center p-5 border-t sm:border-t-0 sm:border-l border-[var(--border)]">
                <div className="relative w-16 h-16 mb-2">
                  <svg viewBox="0 0 36 36" className="w-16 h-16 -rotate-90">
                    <circle cx="18" cy="18" r="15.9" fill="none" stroke="#EEF2FF" strokeWidth="3.5" />
                    <circle cx="18" cy="18" r="15.9" fill="none" stroke="#1B4FD8" strokeWidth="3.5"
                      strokeDasharray={`${scheme.matchScore} ${100 - scheme.matchScore}`} strokeLinecap="round" />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-sm font-bold text-[var(--primary)]">{scheme.matchScore}%</span>
                  </div>
                </div>
                <div className="text-xs text-[var(--muted-foreground)] text-center">Profile Match</div>
                <a href={scheme.provenance.sourceUrl} target="_blank" rel="noopener noreferrer"
                  className="mt-3 flex items-center gap-1 text-xs font-semibold text-[var(--primary)] hover:underline">
                  <ExternalLink size={10} /> Learn More
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Government Portals */}
      <h2 className="font-display text-lg font-bold text-[var(--foreground)] mb-4">Verified Government Portals</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {DEMO_PORTALS.map((portal) => (
          <div key={portal.id} className="bg-white rounded-xl border border-[var(--border)] p-4 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-display font-semibold text-sm text-[var(--foreground)]">{portal.name}</h3>
              <VerificationBadge status={portal.verificationStatus} />
            </div>
            <p className="text-xs text-[var(--muted-foreground)] mb-2">{portal.department}</p>
            <div className="flex flex-wrap gap-1 mb-3">
              {portal.services.slice(0, 2).map((s) => (
                <span key={s} className="text-xs px-1.5 py-0.5 bg-[var(--muted)] text-[var(--muted-foreground)] rounded">{s}</span>
              ))}
              {portal.services.length > 2 && <span className="text-xs text-[var(--muted-foreground)]">+{portal.services.length - 2} more</span>}
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono text-[var(--muted-foreground)]">{portal.integrationMode}</span>
              <button
                onClick={() => handlePortalClick(portal)}
                className="flex items-center gap-1 text-xs font-semibold text-[var(--primary)] hover:underline"
              >
                <ExternalLink size={10} /> Visit Portal
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Redirect confirmation modal */}
      {redirectPortal && (
        <PortalRedirectModal
          portal={redirectPortal}
          approvalName="Government Portal"
          onConfirm={handleConfirm}
          onCancel={() => setRedirectPortal(null)}
        />
      )}
    </div>
  );
}
