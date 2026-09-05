import type { VerificationStatus, DataStatus, ApplicationStatus, RiskLevel, ApplicabilityLevel } from "../types";

interface BadgeProps {
  className?: string;
}

export function VerificationBadge({ status }: { status: VerificationStatus } & BadgeProps) {
  const config = {
    VERIFIED: { label: "✓ Verified Official Source", className: "bg-green-50 text-green-700 border-green-200" },
    PENDING_REVIEW: { label: "⚠ Verification Pending", className: "bg-amber-50 text-amber-700 border-amber-200" },
    UNVERIFIED: { label: "✕ Unverified", className: "bg-red-50 text-red-700 border-red-200" },
    EXPIRED: { label: "✕ Verification Expired", className: "bg-red-50 text-red-700 border-red-200" },
  }[status];
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 text-xs font-medium border rounded ${config.className}`}>
      {config.label}
    </span>
  );
}

export function DataStatusBadge({ status }: { status: DataStatus } & BadgeProps) {
  const config = {
    OFFICIAL: { label: "Official", className: "bg-blue-50 text-blue-700 border-blue-200" },
    DEMO: { label: "DEMO DATA", className: "bg-orange-50 text-orange-700 border-orange-200" },
    AI_RECOMMENDATION: { label: "AI Interpretation", className: "bg-purple-50 text-purple-700 border-purple-200" },
    USER_ENTERED: { label: "User Data", className: "bg-gray-50 text-gray-700 border-gray-200" },
  }[status];
  return (
    <span className={`inline-flex items-center px-2 py-0.5 text-xs font-mono font-medium border rounded ${config.className}`}>
      {config.label}
    </span>
  );
}

export function RiskBadge({ level }: { level: RiskLevel }) {
  const config = {
    HIGH: { label: "High Risk", className: "bg-red-50 text-red-700 border-red-200" },
    MEDIUM: { label: "Medium Risk", className: "bg-amber-50 text-amber-700 border-amber-200" },
    LOW: { label: "Low Risk", className: "bg-green-50 text-green-700 border-green-200" },
  }[level];
  return (
    <span className={`inline-flex items-center px-2 py-0.5 text-xs font-medium border rounded ${config.className}`}>
      {config.label}
    </span>
  );
}

export function ApplicabilityBadge({ level }: { level: ApplicabilityLevel }) {
  const config = {
    LIKELY_REQUIRED: { label: "Likely Required", className: "bg-blue-50 text-blue-700 border-blue-200" },
    POSSIBLY_REQUIRED: { label: "Possibly Required", className: "bg-amber-50 text-amber-700 border-amber-200" },
    NOT_APPLICABLE: { label: "Not Applicable", className: "bg-gray-50 text-gray-600 border-gray-200" },
  }[level];
  return (
    <span className={`inline-flex items-center px-2 py-0.5 text-xs font-medium border rounded ${config.className}`}>
      {config.label}
    </span>
  );
}

export function ApplicationStatusBadge({ status }: { status: ApplicationStatus }) {
  const config: Record<ApplicationStatus, { label: string; className: string }> = {
    DRAFT: { label: "Draft", className: "bg-gray-100 text-gray-600 border-gray-200" },
    READY_TO_APPLY: { label: "Ready to Apply", className: "bg-blue-50 text-blue-700 border-blue-200" },
    SUBMITTED: { label: "Submitted", className: "bg-indigo-50 text-indigo-700 border-indigo-200" },
    ACKNOWLEDGED: { label: "Acknowledged", className: "bg-cyan-50 text-cyan-700 border-cyan-200" },
    UNDER_REVIEW: { label: "Under Review", className: "bg-yellow-50 text-yellow-700 border-yellow-200" },
    DOCUMENT_QUERY: { label: "Document Query", className: "bg-orange-50 text-orange-700 border-orange-200" },
    INSPECTION_PENDING: { label: "Inspection Pending", className: "bg-purple-50 text-purple-700 border-purple-200" },
    QUERY_RAISED: { label: "Query Raised", className: "bg-orange-50 text-orange-700 border-orange-200" },
    APPROVED: { label: "Approved", className: "bg-green-50 text-green-700 border-green-200" },
    REJECTED: { label: "Rejected", className: "bg-red-50 text-red-700 border-red-200" },
    WITHDRAWN: { label: "Withdrawn", className: "bg-gray-100 text-gray-600 border-gray-200" },
  };
  const c = config[status];
  return (
    <span className={`inline-flex items-center px-2 py-0.5 text-xs font-medium border rounded ${c.className}`}>
      {c.label}
    </span>
  );
}

export function ReadinessThresholdBadge({ score }: { score: number }) {
  const threshold =
    score >= 95 ? { label: "Ready to Apply", className: "bg-green-50 text-green-700 border-green-200" }
    : score >= 80 ? { label: "Ready with Review", className: "bg-blue-50 text-blue-700 border-blue-200" }
    : score >= 60 ? { label: "Attention Required", className: "bg-amber-50 text-amber-700 border-amber-200" }
    : { label: "Not Ready", className: "bg-red-50 text-red-700 border-red-200" };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 text-xs font-medium border rounded ${threshold.className}`}>
      {threshold.label}
    </span>
  );
}
