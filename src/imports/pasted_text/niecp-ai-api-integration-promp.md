# NIECP-AI — REAL API SETU / NSWS INTEGRATION + PRODUCTION IMPROVEMENT
# MASTER IMPLEMENTATION PROMPT

You are working on the EXISTING NIECP-AI application.

DO NOT rebuild the application from scratch.
DO NOT remove existing working features.
DO NOT replace the existing UI unnecessarily.
DO NOT create fake government responses.
DO NOT use hard-coded application statuses.
DO NOT use fake API success responses.
DO NOT mark an API as LIVE unless a real authorized request succeeds.

The objective is to upgrade the existing NIECP-AI platform by integrating the
official API Setu / NSWS APIs that are available to the authorized application.

The three target APIs are:

1. /moci/nsws/srv/v1/nsws_license/postLicenseStatus

2. /moci/nsws/srv/v1/nsws_document/fetchFileMetadataSwsId

3. /moci/nsws/srv/v1/nsws_document/getDocument

Use the exact official API documentation and schemas provided by API Setu.
Never guess request parameters, authentication, headers, or response fields.

========================================================
1. PROJECT OBJECTIVE
========================================================

NIECP-AI must function as:

AI Regulatory Intelligence
+
Approval Discovery
+
Application Readiness
+
Government Portal Gateway
+
Government Application Tracking
+
Government Document Access
+
Continuous Compliance

NIECP-AI is NOT the government authority.

It must never:

- grant government approvals
- claim that NIECP-AI approved an application
- replace the official government portal
- guarantee approval
- fabricate government status
- fabricate government documents
- bypass government authentication
- bypass CAPTCHA
- capture OTPs
- store government passwords
- scrape protected government pages

The final decision remains with the government authority.

========================================================
2. REQUIRED ARCHITECTURE
========================================================

Implement:

Frontend
   ↓
NIECP-AI Backend
   ↓
GovernmentPortalAdapter
   ↓
NSWSAdapter
   ↓
API Setu Client
   ↓
Official NSWS APIs

Never call protected API Setu credentials directly from frontend code.

The frontend must communicate only with the NIECP-AI backend.

========================================================
3. NSWS ADAPTER
========================================================

Create or improve:

GovernmentPortalAdapter

Create:

NSWSAdapter

Implement these methods:

getLicenseStatus()
fetchFileMetadata()
getDocument()

Use the exact official request/response schemas.

Example conceptual interface:

class NSWSAdapter:

    async getLicenseStatus(applicationReference):
        pass

    async fetchFileMetadata(swsId):
        pass

    async getDocument(documentReference):
        pass

The actual parameters must come from the official API documentation.

Do not invent parameters.

========================================================
4. API SETU CLIENT
========================================================

Create:

APISetuClient

Responsibilities:

- authentication
- HTTPS communication
- request headers
- request timeout
- retry handling
- rate-limit handling
- response validation
- error handling
- request correlation ID
- safe logging

All authentication must happen server-side.

========================================================
5. ENVIRONMENT CONFIGURATION
========================================================

Use server-side environment variables.

Example:

NSWS_MODE=redirect

APISETU_ENVIRONMENT=uat

APISETU_BASE_URL=

APISETU_API_KEY=

APISETU_CLIENT_ID=

APISETU_CLIENT_SECRET=

APISETU_TOKEN_URL=

NSWS_API_TIMEOUT=30000

NSWS_API_RETRY_COUNT=2

IMPORTANT:

Do not assume all variables are required.

Use only the authentication mechanism specified by official API Setu
documentation.

Never expose secrets using:

VITE_*
NEXT_PUBLIC_*
REACT_APP_*

or any other public frontend environment variable.

========================================================
6. MODE SYSTEM
========================================================

Support three modes:

REDIRECT_MODE
UAT_MODE
LIVE_MODE

REDIRECT_MODE:

Use official NSWS portal links.

UAT_MODE:

Use the authorized API Setu UAT/beta environment.

LIVE_MODE:

Use the authorized production API.

Never automatically change UAT into LIVE.

========================================================
7. LIVE STATUS VERIFICATION
========================================================

Create:

GET /api/integrations/nsws/health

The health endpoint must actually test the configured API connection.

Possible results:

NOT_CONFIGURED
AUTHENTICATION_FAILED
UNAUTHORIZED
UAT_CONNECTED
LIVE_CONNECTED
RATE_LIMITED
API_UNAVAILABLE
INVALID_RESPONSE
VERIFIED

Do not return VERIFIED simply because environment variables exist.

LIVE_API_VERIFIED=true only after:

1. Real authentication succeeds
2. Real authorized API request succeeds
3. Response schema validates
4. Server receives an expected response

========================================================
8. APPLICATION TRACKING
========================================================

Upgrade the existing Application Tracking page.

User should be able to enter:

Application ID / Government Reference
SWS ID
Approval
Department
Submission Date

When the user clicks:

CHECK GOVERNMENT STATUS

perform:

Frontend
 ↓
NIECP backend
 ↓
NSWSAdapter
 ↓
postLicenseStatus
 ↓
API Setu
 ↓
NSWS
 ↓
Real response
 ↓
Validate response
 ↓
Store status
 ↓
Display status

Do not use fake status values.

========================================================
9. GOVERNMENT STATUS UI
========================================================

Create a professional status panel:

Government Application

Application ID:
[actual value]

Current Status:
[actual API value]

Department:
[actual value when available]

Last Updated:
[actual timestamp]

Source:
API Setu / NSWS

Data Source:
OFFICIAL_API

Integration:
LIVE / UAT / REDIRECT

Example status mapping can ONLY be implemented after confirming the official
response values.

If the API returns a different status terminology, preserve the government
status and optionally map it to the application's internal status.

========================================================
10. STATUS HISTORY
========================================================

Store every actual government status synchronization.

Database:

government_application_status_history

Fields:

id
application_id
government_reference
previous_status
new_status
source
environment
retrieved_at
request_id

Display:

Application Timeline

Submitted
↓
Under Review
↓
Query Raised
↓
Approved

Only display stages that are actually supported by returned data.

Do not create fake timeline events.

========================================================
11. DOCUMENT METADATA
========================================================

Integrate:

/moci/nsws/srv/v1/nsws_document/fetchFileMetadataSwsId

Create:

Government Documents

Flow:

SWS ID
 ↓
NIECP Backend
 ↓
NSWSAdapter
 ↓
fetchFileMetadataSwsId
 ↓
API Setu
 ↓
NSWS
 ↓
Real metadata
 ↓
Validate
 ↓
Display

Display available document metadata such as:

- document name
- document type
- document ID/reference
- upload/submission date
- status
- available action

Only show fields actually returned by the API.

========================================================
12. DOCUMENT RETRIEVAL
========================================================

Integrate:

/moci/nsws/srv/v1/nsws_document/getDocument

Flow:

User
 ↓
Select authorized document
 ↓
NIECP backend
 ↓
Ownership check
 ↓
NSWSAdapter
 ↓
API Setu
 ↓
NSWS getDocument
 ↓
Validate response
 ↓
Secure document response
 ↓
Authorized user

Never expose the raw API credential to the browser.

========================================================
13. DOCUMENT SECURITY
========================================================

Before retrieving a document:

Verify:

Authenticated user
        ↓
Business ownership
        ↓
Application ownership
        ↓
Document belongs to application

Prevent IDOR.

User A must never retrieve User B's government document.

Never store government documents publicly.

Never expose permanent public URLs for protected government documents.

Do not log document contents.

========================================================
14. APPLICATION READINESS
========================================================

Keep the existing AI Application Readiness feature.

Before:

GET APPROVAL

calculate:

Eligibility
Documents
Business Information
Compliance

Example:

Application Readiness: 91%

Eligibility: 100%
Documents: 85%
Business Data: 100%
Compliance: 90%

If requirements are missing:

Application Not Ready

Missing:

- Factory Layout
- Fire Safety Certificate

Show:

FIX REQUIREMENTS

Do not redirect until the user satisfies the configured readiness gate.

========================================================
15. GET APPROVAL FLOW
========================================================

Use:

AI Approval Analysis
        ↓
Application Readiness
        ↓
Document Validation
        ↓
User Confirmation
        ↓
Government Integration
        ↓
Official NSWS Portal/API

Before redirecting:

"You are about to continue on the official government platform."

Buttons:

CONTINUE TO OFFICIAL PORTAL
CANCEL

If an authorized API operation is available, use it according to official
API capabilities.

If an operation is not available:

use official portal redirect.

========================================================
16. API FAILURE FALLBACK
========================================================

If NSWS API fails:

DO NOT show fake data.

Show:

"Government API temporarily unavailable."

Display:

Last verified status:
[actual last stored status]

Last synchronized:
[actual timestamp]

Then show:

CHECK OFFICIAL GOVERNMENT PORTAL

This guarantees that NIECP-AI remains useful even when the API is unavailable.

========================================================
17. DATA PROVENANCE
========================================================

Every government-derived record must contain:

source_type
source_name
source_environment
source_reference
retrieved_at
verified_at

Example:

source_type:
OFFICIAL_API

source_name:
API Setu / NSWS

source_environment:
UAT

Never label manually entered information as OFFICIAL_API.

========================================================
18. GOVERNMENT PORTAL VERIFICATION
========================================================

For every government portal:

Show:

✓ Verified Official Portal

Government Authority:
[actual authority]

Source:
[official source]

Last Verified:
[date]

Never invent verification dates.

Never mark an unverified URL as official.

========================================================
19. STATE GOVERNMENT INTEGRATION
========================================================

Maintain the existing state portal architecture.

Support:

Tamil Nadu
Karnataka
Maharashtra
Telangana
Kerala

Use official government portal URLs only.

If no authorized API exists:

REDIRECT_MODE

Do not fabricate state APIs.

========================================================
20. DATABASE
========================================================

Ensure production database contains appropriate tables.

Minimum:

government_integrations
government_applications
government_status_history
government_documents
government_api_audit_logs

Store only necessary data.

Use foreign keys.

Use indexes on:

application_id
government_reference
sws_id
user_id

========================================================
21. API AUDIT LOG
========================================================

For every API request store:

request_id
user_id
application_id
provider
operation
environment
timestamp
http_status
success
error_code

NEVER store:

API key
client secret
access token
password
OTP
document contents

========================================================
22. ERROR HANDLING
========================================================

Implement:

401 → Authentication failed
403 → Access denied
404 → Government resource not found
429 → Rate limit reached
5xx → Government service unavailable
Timeout → Government API timeout
Invalid response → Response validation failed

Provide user-friendly messages.

Never expose stack traces.

========================================================
23. RATE LIMITING
========================================================

Follow API Setu/NSWS rate limits exactly.

Implement:

- timeout
- exponential backoff where permitted
- Retry-After support
- maximum retry count

Do not continuously poll government APIs.

========================================================
24. CACHING
========================================================

Where permitted by API policy:

Cache non-sensitive government information.

Do not cache sensitive documents unnecessarily.

For application status:

Display:

Last synchronized:
DATE/TIME

Allow:

REFRESH STATUS

Do not refresh continuously.

========================================================
25. TESTING
========================================================

Create automated tests for:

1. NSWS adapter
2. Authentication
3. Status API
4. Document metadata API
5. Document retrieval
6. Authorization
7. IDOR prevention
8. API failures
9. Rate limiting
10. Database persistence
11. Application tracking
12. Government portal fallback

Use mocks ONLY for unit tests.

Clearly label mocked tests.

Do not call mocked results "LIVE API tests."

========================================================
26. REAL UAT TEST
========================================================

When authorized UAT credentials are configured:

Run a real UAT API request.

Record:

environment
operation
timestamp
HTTP status
response validation
success/failure
request ID

Do not record sensitive information.

========================================================
27. REAL PRODUCTION TEST
========================================================

Only after production authorization:

Set:

APISETU_ENVIRONMENT=production

NSWS_MODE=live

Run a real authorized API request.

Verify:

Authentication PASS
API request PASS
Response PASS
Schema validation PASS
Database persistence PASS
Frontend display PASS

Only then:

NSWS LIVE API = VERIFIED

========================================================
28. END-TO-END TEST
========================================================

Test this exact flow:

Create account
 ↓
Login
 ↓
Create business profile
 ↓
AI identifies approvals
 ↓
Select approval
 ↓
Check eligibility
 ↓
Upload documents
 ↓
Application readiness
 ↓
Get Approval
 ↓
User confirmation
 ↓
Official NSWS integration
 ↓
Application reference
 ↓
Track application
 ↓
Check government status
 ↓
Retrieve authorized document metadata
 ↓
Retrieve authorized document
 ↓
Store verified data
 ↓
Display status

Every step must use actual connected functionality.

No dead buttons.

No fake success messages.

No hard-coded government responses.

========================================================
29. UI IMPROVEMENT
========================================================

Improve the existing UI without destroying its design.

Add:

Government Integration Dashboard

Cards:

NSWS Connection
API Environment
Authentication
Last Successful Request
Last Sync
API Health

Example:

NSWS Integration

● LIVE CONNECTED

Provider:
API Setu / NSWS

Environment:
Production

Last Successful Request:
01 Sep 2026, 10:42 AM

Status API:
✓ Connected

Document API:
✓ Connected

========================================================
30. ADMIN DIAGNOSTICS
========================================================

Create:

Admin → Integrations → NSWS

Show:

Connection status
Environment
Last successful request
Last failed request
Success rate
Average response time
Rate-limit events
Authentication status

Never display credentials.

========================================================
31. SECURITY TESTS
========================================================

Test:

- unauthenticated API access
- expired sessions
- invalid application IDs
- another user's application ID
- another user's SWS ID
- another user's document ID
- malformed requests
- replay attempts
- excessive requests

All must fail safely.

========================================================
32. DEPLOYMENT
========================================================

Deploy the complete system.

Verify:

Frontend
Backend
Database
Environment variables
HTTPS
CORS
Authentication
API connectivity
Background jobs if used

The government API request must originate from the deployed backend.

========================================================
33. NO MOCKS IN PRODUCTION
========================================================

Production must not use:

mockGovernmentStatus()
fakeNSWSResponse()
demoApprovalStatus()
hardcodedGovernmentData

Remove or isolate all demo/mock providers.

Allowed:

Unit-test mocks.

Not allowed:

Production mock responses.

========================================================
34. PRODUCTION READINESS CHECK
========================================================

Create a system health page showing:

Database:
✓ Connected

Backend:
✓ Healthy

NSWS API:
✓ / ⚠ / ✕

Authentication:
✓ / ✕

Status API:
✓ / ✕

Document Metadata API:
✓ / ✕

Document API:
✓ / ✕

E2E:
✓ / ✕

Environment:
UAT / PRODUCTION

========================================================
35. ACCEPTANCE CRITERIA
========================================================

Do not declare this task complete until:

✓ Existing NIECP-AI functionality remains working
✓ NSWSAdapter implemented
✓ APISetuClient implemented
✓ Authentication implemented according to official documentation
✓ Status API integrated
✓ Document metadata API integrated
✓ Document retrieval API integrated
✓ Backend-only credentials
✓ Application ownership enforced
✓ IDOR protection tested
✓ Real UAT test completed when credentials exist
✓ Production authorization verified before LIVE mode
✓ Real production API request succeeds
✓ Response schema validated
✓ Government data persisted
✓ Application tracker updated from real data
✓ Document metadata comes from real API
✓ Authorized document retrieval works
✓ API failures have safe fallback
✓ Official portal redirect works
✓ No fake government data
✓ No hard-coded production statuses
✓ No dead buttons
✓ No exposed secrets
✓ Automated tests run successfully
✓ Production E2E test passes
✓ API audit logging implemented
✓ Evidence report generated

========================================================
36. FINAL VALIDATION REPORT
========================================================

Generate:

NSWS_INTEGRATION_VALIDATION.md

Include:

Project:
NIECP-AI

Provider:
API Setu / NSWS

Environment:
UAT / Production

Authentication:
PASS / FAIL

Status API:
PASS / FAIL

Document Metadata API:
PASS / FAIL

Document API:
PASS / FAIL

Database:
PASS / FAIL

E2E:
PASS / FAIL

Security:
PASS / FAIL

Fallback:
PASS / FAIL

LIVE verification:
PASS / FAIL

Last successful request:
DATE/TIME

Do not include secrets or sensitive government data.

========================================================
FINAL RULE
========================================================

The objective is NOT to make the dashboard say:

"Government API Connected."

The objective is to prove:

NIECP-AI
   ↓
Backend
   ↓
Authenticated API Setu connection
   ↓
Authorized NSWS API
   ↓
Real government response
   ↓
Validated response
   ↓
Database
   ↓
Application Tracker
   ↓
User

Only after this real chain succeeds may the UI display:

✓ API Setu / NSWS LIVE
✓ Government API Verified

If authorization or credentials are not available, keep the system in
UAT/REDIRECT mode and clearly identify what is missing.

Never fake LIVE integration.