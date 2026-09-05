/**
 * NSWSAdapter — Frontend integration layer for API Setu / NSWS
 *
 * Architecture (REQUIRED — never deviate):
 *   Browser (this file)
 *     → NIECP-AI Backend (/api/integrations/nsws/*)
 *       → NSWSAdapter (Python/server-side)
 *         → APISetuClient
 *           → API Setu
 *             → Official NSWS APIs
 *
 * The browser NEVER calls API Setu directly.
 * All government API credentials are server-side only.
 * This file manages mode detection, typed request/response interfaces,
 * safe error handling, and honest fallback messaging.
 *
 * Mode configuration (VITE_NSWS_MODE in frontend .env — controls routing only):
 *   redirect  — official government portal redirect (default, no API calls)
 *   uat       — API Setu UAT/beta environment (authorized test credentials required on backend)
 *   live      — API Setu production (officially authorized credentials required on backend)
 *
 * Server-side env vars (NEVER in frontend):
 *   APISETU_ENVIRONMENT     (uat | production)
 *   APISETU_BASE_URL
 *   APISETU_API_KEY
 *   APISETU_CLIENT_ID
 *   APISETU_CLIENT_SECRET
 *   APISETU_TOKEN_URL
 *   NSWS_API_TIMEOUT
 *   NSWS_API_RETRY_COUNT
 */

// ── Types ──────────────────────────────────────────────────────────────────────

export type NSWSMode = "test" | "redirect" | "uat" | "live";

/**
 * Extended health status covering all states from the backend health endpoint.
 * Source: Part 7 of the integration specification.
 */
export type NSWSAuthStatus =
  | "NOT_CONFIGURED"
  | "PENDING_AUTHORIZATION"
  | "AUTHENTICATION_FAILED"
  | "UNAUTHORIZED"
  | "UAT_CONNECTED"
  | "LIVE_CONNECTED"
  | "RATE_LIMITED"
  | "API_UNAVAILABLE"
  | "INVALID_RESPONSE"
  | "VERIFIED"
  | "REDIRECT_MODE";

export type NSWSStatusSource = "OFFICIAL_API" | "USER_ENTERED" | "OFFICIAL_PORTAL";

export type NSWSEnvironment = "redirect" | "uat" | "production" | "demo";

/** Per-API status returned by the health endpoint */
export interface NSWSAPIHealth {
  status_api: NSWSAuthStatus;
  document_metadata_api: NSWSAuthStatus;
  document_api: NSWSAuthStatus;
}

export interface NSWSHealthResponse {
  provider: "API Setu / NSWS";
  mode: NSWSMode;
  status: NSWSAuthStatus;
  environment: NSWSEnvironment;
  last_checked: string | null;
  last_error: string | null;
  /** Per-API health — null when backend is unavailable */
  apis: NSWSAPIHealth | null;
}

/**
 * Government license/approval status.
 * Mapped from the API Setu postLicenseStatus response.
 * Parameter and field names must match official API Setu documentation.
 */
export interface NSWSLicenseStatus {
  application_reference: string;
  sws_id: string | null;
  government_status: string;
  department: string | null;
  last_updated: string;
  environment: NSWSEnvironment;
  source: NSWSStatusSource;
  request_id: string | null;
}

/**
 * Government document metadata.
 * Mapped from fetchFileMetadataSwsId response.
 * Only fields actually returned by the API are populated.
 */
export interface NSWSFileMetadata {
  sws_id: string;
  document_name: string | null;
  document_type: string | null;
  document_reference: string | null;
  upload_date: string | null;
  document_status: string | null;
  available_actions: string[];
  environment: NSWSEnvironment;
  source: NSWSStatusSource;
}

export interface NSWSDocumentResponse {
  document_id: string;
  application_id: string;
  document_name: string;
  document_type: string;
  document_status: string;
  /** Signed download URL — valid only for the requesting session */
  document_url: string | null;
  created_at: string | null;
  updated_at: string | null;
  environment: NSWSEnvironment;
  source: NSWSStatusSource;
}

export interface NSWSApplicationStatus {
  application_id: string;
  government_reference_id: string | null;
  status: string;
  status_source: NSWSStatusSource;
  last_updated: string;
}

// ── Error class ────────────────────────────────────────────────────────────────

export class NSWSError extends Error {
  constructor(
    public code: string,
    message: string,
    public httpStatus?: number
  ) {
    super(message);
    this.name = "NSWSError";
  }
}

// ── Error messages (safe, user-facing) ────────────────────────────────────────

const NSWS_ERROR_MESSAGES: Record<number, string> = {
  400: "Invalid request sent to government API. Please check the application data.",
  401: "Government API authorization is required or has expired.",
  403: "Access to this government resource is not authorized.",
  404: "Government document was not found.",
  408: "Government API request timed out. Please try again.",
  409: "A conflict occurred with the government API request.",
  429: "Government API request limit reached. Please try again later.",
  500: "Government service temporarily unavailable.",
  502: "Government API gateway error. Please try again shortly.",
  503: "Government service is temporarily unavailable. Please try again later.",
};

function userFacingError(status: number): string {
  return NSWS_ERROR_MESSAGES[status] ?? "Government service temporarily unavailable.";
}

// ── Mode + config detection ────────────────────────────────────────────────────

function getNSWSMode(): NSWSMode {
  const raw = (import.meta as { env?: Record<string, string> }).env?.VITE_NSWS_MODE ?? "redirect";
  if (raw === "live" || raw === "test" || raw === "redirect" || raw === "uat") return raw as NSWSMode;
  return "redirect";
}

function getBackendUrl(): string {
  return (import.meta as { env?: Record<string, string> }).env?.VITE_API_URL ?? "";
}

const NSWS_MODE = getNSWSMode();
const BACKEND_URL = getBackendUrl();

// ── Singleton health cache ─────────────────────────────────────────────────────

let _healthCache: NSWSHealthResponse | null = null;

export function getCachedHealth(): NSWSHealthResponse | null {
  return _healthCache;
}

// ── Backend fetch helper ───────────────────────────────────────────────────────

async function backendPost<T>(path: string, body: Record<string, unknown>): Promise<T> {
  if (!BACKEND_URL) {
    throw new NSWSError(
      "BACKEND_UNAVAILABLE",
      "Government API requires the NIECP-AI backend. Continue to the official NSWS portal.",
      0
    );
  }
  const res = await fetch(`${BACKEND_URL}${path}`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok) {
    throw new NSWSError(`HTTP_${res.status}`, userFacingError(res.status), res.status);
  }
  return res.json() as Promise<T>;
}

async function backendGet<T>(path: string): Promise<T> {
  if (!BACKEND_URL) {
    throw new NSWSError("BACKEND_UNAVAILABLE", "Backend not configured.", 0);
  }
  const res = await fetch(`${BACKEND_URL}${path}`, {
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) {
    throw new NSWSError(`HTTP_${res.status}`, userFacingError(res.status), res.status);
  }
  return res.json() as Promise<T>;
}

// ── API: Health check ──────────────────────────────────────────────────────────

/**
 * Query GET /api/integrations/nsws/health on the NIECP-AI backend.
 * The backend performs a real authenticated probe and returns the verified status.
 * Returns a synthetic response in frontend-only demo mode.
 */
export async function checkNSWSHealth(): Promise<NSWSHealthResponse> {
  if (!BACKEND_URL) {
    const modeStatus: NSWSAuthStatus =
      NSWS_MODE === "redirect" ? "REDIRECT_MODE" :
      NSWS_MODE === "uat" ? "PENDING_AUTHORIZATION" :
      NSWS_MODE === "live" ? "PENDING_AUTHORIZATION" :
      "NOT_CONFIGURED";

    const synthetic: NSWSHealthResponse = {
      provider: "API Setu / NSWS",
      mode: NSWS_MODE,
      status: modeStatus,
      environment: NSWS_MODE === "redirect" ? "redirect" : NSWS_MODE === "uat" ? "uat" : "demo",
      last_checked: null,
      last_error:
        NSWS_MODE === "redirect"
          ? null
          : "Backend not configured — API Setu credentials pending official authorization.",
      apis: null,
    };
    _healthCache = synthetic;
    return synthetic;
  }

  const data = await backendGet<NSWSHealthResponse>("/api/integrations/nsws/health");
  _healthCache = data;
  return data;
}

// ── API: Government License Status (postLicenseStatus) ────────────────────────

/**
 * Check the official government application status via API Setu postLicenseStatus.
 *
 * Flow: Frontend → NIECP Backend → NSWSAdapter → API Setu → postLicenseStatus → NSWS
 *
 * Parameters must match the official API Setu postLicenseStatus schema.
 * The backend is responsible for constructing the actual API Setu request.
 *
 * In REDIRECT_MODE: throws NSWSError("REDIRECT_MODE") — no API call is made.
 * In UAT/LIVE mode with no backend: throws NSWSError("BACKEND_UNAVAILABLE").
 */
export async function getLicenseStatus(
  applicationReference: string,
  swsId?: string
): Promise<NSWSLicenseStatus> {
  if (NSWS_MODE === "redirect" || NSWS_MODE === "test") {
    throw new NSWSError(
      "REDIRECT_MODE",
      "Automatic status check requires authorized API Setu credentials. Continue to the official NSWS portal.",
      0
    );
  }

  return backendPost<NSWSLicenseStatus>("/api/integrations/nsws/license-status", {
    application_reference: applicationReference,
    ...(swsId ? { sws_id: swsId } : {}),
  });
}

// ── API: Fetch File Metadata (fetchFileMetadataSwsId) ─────────────────────────

/**
 * Retrieve document metadata for a given SWS ID via API Setu fetchFileMetadataSwsId.
 *
 * Flow: Frontend → NIECP Backend → NSWSAdapter → API Setu → fetchFileMetadataSwsId → NSWS
 *
 * Only shows fields actually returned by the API — no fabricated metadata.
 */
export async function fetchFileMetadata(swsId: string): Promise<NSWSFileMetadata> {
  if (NSWS_MODE === "redirect" || NSWS_MODE === "test") {
    throw new NSWSError(
      "REDIRECT_MODE",
      "Document metadata retrieval requires authorized API Setu credentials.",
      0
    );
  }

  return backendPost<NSWSFileMetadata>("/api/integrations/nsws/file-metadata", {
    sws_id: swsId,
  });
}

// ── API: Get Document (getDocument) ───────────────────────────────────────────

/**
 * Retrieve a government document via API Setu getDocument.
 *
 * Flow: Frontend → NIECP Backend → (ownership check) → NSWSAdapter → API Setu → getDocument → NSWS
 *
 * Security enforced on the backend:
 *   - Authenticated user required
 *   - Application must belong to the requesting user (IDOR protection)
 *   - Document must belong to the application
 *   - Document contents are never logged
 *   - Raw API credentials are never exposed to the browser
 */
export async function getDocument(
  applicationId: string,
  documentId: string,
  authToken: string
): Promise<NSWSDocumentResponse> {
  if (NSWS_MODE === "redirect" || NSWS_MODE === "test") {
    throw new NSWSError(
      "REDIRECT_MODE",
      "Document retrieval is currently unavailable. Continue to the official NSWS portal.",
      0
    );
  }

  if (!BACKEND_URL) {
    throw new NSWSError(
      "BACKEND_UNAVAILABLE",
      "Document retrieval requires the NIECP-AI backend. Continue to the official NSWS portal.",
      0
    );
  }

  const url = `${BACKEND_URL}/api/integrations/nsws/documents/${encodeURIComponent(documentId)}?application_id=${encodeURIComponent(applicationId)}`;
  const res = await fetch(url, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${authToken}`,
    },
    signal: AbortSignal.timeout(30_000),
  });

  if (!res.ok) {
    throw new NSWSError(`HTTP_${res.status}`, userFacingError(res.status), res.status);
  }

  return res.json() as Promise<NSWSDocumentResponse>;
}

// ── API: Application Status (legacy helper) ────────────────────────────────────

export async function getApplicationStatus(
  applicationId: string,
  authToken: string
): Promise<NSWSApplicationStatus> {
  if (NSWS_MODE === "redirect" || !BACKEND_URL) {
    return {
      application_id: applicationId,
      government_reference_id: null,
      status: "MANUAL_TRACKING",
      status_source: "USER_ENTERED",
      last_updated: new Date().toISOString(),
    };
  }

  const res = await fetch(
    `${BACKEND_URL}/api/integrations/nsws/applications/${encodeURIComponent(applicationId)}/status`,
    {
      credentials: "include",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${authToken}` },
      signal: AbortSignal.timeout(15_000),
    }
  );

  if (!res.ok) {
    throw new NSWSError(`HTTP_${res.status}`, userFacingError(res.status), res.status);
  }

  return res.json() as Promise<NSWSApplicationStatus>;
}

// ── UI helpers ────────────────────────────────────────────────────────────────

export function getNSWSModeLabel(): string {
  switch (NSWS_MODE) {
    case "live": return "LIVE API";
    case "uat":  return "UAT MODE";
    case "test": return "TEST MODE";
    default:     return "REDIRECT";
  }
}

export function getNSWSEnvironmentLabel(): string {
  switch (NSWS_MODE) {
    case "live": return "PRODUCTION";
    case "uat":  return "UAT / BETA";
    case "test": return "TEST";
    default:     return "REDIRECT MODE";
  }
}

/** Integration status display config for all possible health states */
export const NSWS_STATUS_CONFIG: Record<
  NSWSAuthStatus,
  { label: string; color: string; bg: string; border: string; icon: string }
> = {
  NOT_CONFIGURED: {
    label: "NOT CONFIGURED",
    color: "text-slate-600",
    bg: "bg-slate-50",
    border: "border-slate-200",
    icon: "○",
  },
  PENDING_AUTHORIZATION: {
    label: "PENDING AUTHORIZATION",
    color: "text-amber-700",
    bg: "bg-amber-50",
    border: "border-amber-200",
    icon: "⏳",
  },
  AUTHENTICATION_FAILED: {
    label: "AUTHENTICATION FAILED",
    color: "text-red-700",
    bg: "bg-red-50",
    border: "border-red-200",
    icon: "✕",
  },
  UNAUTHORIZED: {
    label: "UNAUTHORIZED",
    color: "text-red-700",
    bg: "bg-red-50",
    border: "border-red-200",
    icon: "✕",
  },
  UAT_CONNECTED: {
    label: "UAT CONNECTED",
    color: "text-blue-700",
    bg: "bg-blue-50",
    border: "border-blue-200",
    icon: "◑",
  },
  LIVE_CONNECTED: {
    label: "LIVE CONNECTED",
    color: "text-green-700",
    bg: "bg-green-50",
    border: "border-green-200",
    icon: "●",
  },
  RATE_LIMITED: {
    label: "RATE LIMITED",
    color: "text-orange-700",
    bg: "bg-orange-50",
    border: "border-orange-200",
    icon: "⧗",
  },
  API_UNAVAILABLE: {
    label: "API UNAVAILABLE",
    color: "text-red-700",
    bg: "bg-red-50",
    border: "border-red-200",
    icon: "✕",
  },
  INVALID_RESPONSE: {
    label: "INVALID RESPONSE",
    color: "text-red-700",
    bg: "bg-red-50",
    border: "border-red-200",
    icon: "✕",
  },
  VERIFIED: {
    label: "LIVE API VERIFIED",
    color: "text-green-700",
    bg: "bg-green-50",
    border: "border-green-200",
    icon: "✓",
  },
  REDIRECT_MODE: {
    label: "REDIRECT MODE",
    color: "text-blue-700",
    bg: "bg-blue-50",
    border: "border-blue-200",
    icon: "→",
  },
};

export const NSWS_OFFICIAL_URL = "https://www.nsws.gov.in";
export { NSWS_MODE };
