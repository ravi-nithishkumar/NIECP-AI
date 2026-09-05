export type UserRole = "BUSINESS_OWNER" | "GOVERNMENT_OFFICER" | "ADMIN";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  businessId?: string;
}

export type VerificationStatus = "VERIFIED" | "PENDING_REVIEW" | "UNVERIFIED" | "EXPIRED";
export type DataStatus = "OFFICIAL" | "DEMO" | "AI_RECOMMENDATION" | "USER_ENTERED";
export type CopilotSourceType = "VERIFIED FACT" | "AI INTERPRETATION" | "USER DATA";
export type IntegrationMode = "DEMO" | "REDIRECT" | "LIVE_API";

export type ApplicabilityLevel = "LIKELY_REQUIRED" | "POSSIBLY_REQUIRED" | "NOT_APPLICABLE";
export type RiskLevel = "HIGH" | "MEDIUM" | "LOW";
export type ReadinessThreshold = "NOT_READY" | "ATTENTION_REQUIRED" | "READY_WITH_REVIEW" | "READY_TO_APPLY";

export interface DataProvenance {
  sourceName: string;
  sourceUrl?: string;
  sourceType: string;
  sourceAuthority: string;
  lastVerifiedAt: string;
  verificationStatus: VerificationStatus;
  dataStatus: DataStatus;
}

export interface Approval {
  id: string;
  name: string;
  category: string;
  department: string;
  authority: "STATE" | "CENTRAL";
  applicability: ApplicabilityLevel;
  riskLevel: RiskLevel;
  readinessScore: number;
  triggers: string[];
  requiredDocuments: RequiredDocument[];
  feeEstimate?: string;
  processingTimeline?: string;
  renewalRequired: boolean;
  renewalPeriodYears?: number;
  portalId?: string;
  provenance: DataProvenance;
  status?: ApprovalStatus;
}

export type ApprovalStatus = "NOT_STARTED" | "IN_PROGRESS" | "SUBMITTED" | "APPROVED" | "REJECTED";

export interface RequiredDocument {
  id: string;
  name: string;
  description: string;
  status: "UPLOADED" | "MISSING" | "EXPIRING" | "EXPIRED" | "NEEDS_VERIFICATION";
  mandatory: boolean;
}

export interface ReadinessScore {
  overall: number;
  eligibility: number;
  documents: number;
  businessData: number;
  compliance: number;
  requiredData: number;
  threshold: ReadinessThreshold;
}

export interface ComplianceItem {
  id: string;
  name: string;
  category: string;
  frequency: string;
  nextDueDate: string;
  status: "COMPLIANT" | "DUE_SOON" | "OVERDUE" | "NOT_APPLICABLE";
  riskLevel: RiskLevel;
  provenance: DataProvenance;
}

export interface Application {
  id: string;
  approvalName: string;
  approvalId: string;
  referenceId?: string;
  portalName: string;
  department: string;
  submittedDate?: string;
  currentStatus: ApplicationStatus;
  statusHistory: ApplicationStatusEntry[];
  queries: GovernmentQuery[];
  riskLevel: RiskLevel;
}

export type ApplicationStatus =
  | "DRAFT"
  | "READY_TO_APPLY"
  | "SUBMITTED"
  | "ACKNOWLEDGED"
  | "UNDER_REVIEW"
  | "DOCUMENT_QUERY"
  | "INSPECTION_PENDING"
  | "QUERY_RAISED"
  | "APPROVED"
  | "REJECTED"
  | "WITHDRAWN";

export interface ApplicationStatusEntry {
  status: ApplicationStatus;
  timestamp: string;
  note?: string;
}

export interface GovernmentQuery {
  id: string;
  queryText: string;
  dateIssued: string;
  responseDeadline: string;
  department: string;
  status: "OPEN" | "RESPONDED" | "CLOSED";
  requiredDocuments?: string[];
}

export interface GovernmentScheme {
  id: string;
  name: string;
  description: string;
  authority: string;
  category: string;
  matchScore: number;
  matchReasons: string[];
  benefitType: string;
  maxBenefit?: string;
  provenance: DataProvenance;
}

export interface GovernmentPortal {
  id: string;
  name: string;
  department: string;
  state: string;
  officialUrl: string;
  verificationStatus: VerificationStatus;
  lastVerifiedAt: string;
  integrationMode: IntegrationMode;
  services: string[];
}

export interface Document {
  id: string;
  name: string;
  type: string;
  uploadedAt: string;
  expiryDate?: string;
  status: "VALID" | "EXPIRING" | "EXPIRED" | "UNVERIFIED";
  extractedData?: Record<string, string>;
  confidenceScore?: number;
}

export interface BusinessProfile {
  id: string;
  businessName: string;
  businessType: string;
  registrationNumber?: string;
  pan?: string;
  gstin?: string;
  udyamNumber?: string;
  email: string;
  phone: string;
  state: string;
  district: string;
  city: string;
  pinCode: string;
  industry: string;
  subIndustry: string;
  primaryActivity: string;
  investmentCrore: number;
  annualTurnoverCrore: number;
  employees: number;
  hasFactory: boolean;
  hazardousMaterial: boolean;
  wasteGeneration: boolean;
  airEmissions: boolean;
  waterDischarge: boolean;
  boilerUse: boolean;
  exportActivity: boolean;
}

export interface DashboardMetrics {
  complianceHealth: number;
  potentialApprovals: number;
  readyToApply: number;
  pendingApplications: number;
  upcomingDeadlines: number;
  highRiskActions: number;
}

export interface CopilotMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  sourceType?: CopilotSourceType;
  sources?: string[];
}
