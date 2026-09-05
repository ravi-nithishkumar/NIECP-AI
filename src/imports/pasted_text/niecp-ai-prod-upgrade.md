# NIECP-AI — FINAL PRODUCTION VERIFICATION & GOVERNMENT API UPGRADE

You are working on the EXISTING NIECP-AI application.

Do not redesign or rebuild the application from scratch.
Do not remove existing functionality.
Inspect the current codebase first and fix the actual implementation.

GOAL:
Take the current NIECP-AI project from approximately 9.0/10 toward
9.5/10 by fixing and proving the following two remaining gaps:

1. REAL GOVERNMENT LIVE API INTEGRATION
2. PRODUCTION + END-TO-END VALIDATION

========================================================
PART 1 — REAL GOVERNMENT API
========================================================

Integrate NIECP-AI with the official API Setu / NSWS integration.

Known NSWS API endpoint:

https://beta.api-setu.in/moci/nsws/srv/v1/nsws_document/getDocument

IMPORTANT:

This endpoint must NOT be treated as a working LIVE API merely because
the URL exists.

The system must verify actual authentication and an actual API response.

DO NOT:

- create a fake government API
- return hard-coded government data
- create fake application statuses
- create fake approval certificates
- simulate successful API responses in production
- guess API authentication
- expose API credentials in frontend code
- scrape protected government pages
- bypass CAPTCHA or OTP
- claim government approval was granted by NIECP-AI

========================================================
PART 2 — GOVERNMENT API ADAPTER
========================================================

Maintain a clean adapter architecture:

GovernmentPortalAdapter
        ↓
NSWSAdapter
        ↓
API Setu / NSWS

Create/fix:

GovernmentPortalAdapter
NSWSAdapter
APISetuAdapter

The backend must be responsible for all government API calls.

Frontend must NEVER directly call API Setu.

Correct:

Frontend
 ↓
NIECP-AI Backend
 ↓
NSWSAdapter
 ↓
API Setu / NSWS

Incorrect:

Frontend
 ↓
API Setu

========================================================
PART 3 — API MODES
========================================================

Support:

NSWS_MODE=redirect
NSWS_MODE=demo
NSWS_MODE=live

REDIRECT MODE:

Use verified official government portal URLs.

DEMO MODE:

Only for development/testing.

Clearly label:

DEMO DATA

LIVE MODE:

Only use when valid official API credentials and authorization
are available.

========================================================
PART 4 — API CREDENTIALS
========================================================

Use server-side environment variables.

Example:

NSWS_MODE=live

NSWS_API_BASE_URL=
NSWS_API_KEY=
NSWS_CLIENT_ID=
NSWS_CLIENT_SECRET=
NSWS_ACCESS_TOKEN=

Never put these into:

- React
- Vite frontend variables
- localStorage
- browser JavaScript
- GitHub
- public files

If credentials are missing, show:

"API Setu / NSWS LIVE API:
PENDING OFFICIAL AUTHORIZATION"

========================================================
PART 5 — REAL API HEALTH CHECK
========================================================

Create:

GET /api/government/nsws/health

The backend must perform an actual authenticated request when
NSWS_MODE=live.

Return:

{
  "provider": "API Setu / NSWS",
  "status": "VERIFIED",
  "mode": "LIVE",
  "last_checked": "..."
}

ONLY return:

VERIFIED

after a real authenticated request succeeds.

Possible states:

VERIFIED
PENDING_AUTHORIZATION
AUTHENTICATION_FAILED
UNAVAILABLE
REDIRECT_MODE

Never determine LIVE status simply because:

NSWS_MODE=live

========================================================
PART 6 — GET DOCUMENT
========================================================

Implement the official getDocument API according to its actual
published request and response schema.

Do NOT invent parameters.

Do NOT assume the response structure.

Use the exact documentation supplied by API Setu/NSWS.

Flow:

User
 ↓
Application
 ↓
Application ID
 ↓
Document ID
 ↓
Backend authorization
 ↓
NSWSAdapter
 ↓
API Setu
 ↓
NSWS
 ↓
Real response
 ↓
Backend validation
 ↓
Frontend

Validate:

- authenticated user
- application ownership
- document ownership
- application ID
- document ID

Prevent IDOR.

========================================================
PART 7 — GOVERNMENT APPLICATION STATUS
========================================================

Government status must always have a source.

Allowed:

OFFICIAL_API
OFFICIAL_PORTAL
USER_ENTERED

Example:

APPROVED
Source: OFFICIAL_API

or:

UNDER_REVIEW
Source: OFFICIAL_PORTAL

or:

SUBMITTED
Source: USER_ENTERED

Never fabricate:

APPROVED

from NIECP-AI.

NIECP-AI is NOT the government authority.

========================================================
PART 8 — APPLICATION READINESS
========================================================

Before:

GET APPROVAL

calculate dynamically:

Eligibility
Documents
Business Information
Compliance

Example:

Application Readiness: 91%

The value must come from actual data.

Do NOT hard-code:

91%
85%
90%

If requirements are missing:

Application Not Ready

Missing:

- Factory Layout
- Fire Safety Certificate

Button:

FIX REQUIREMENTS

========================================================
PART 9 — OFFICIAL GOVERNMENT PORTAL
========================================================

Before redirecting:

Display:

"You are about to leave NIECP-AI and continue your application on
the official government portal."

Buttons:

CONTINUE TO OFFICIAL PORTAL
CANCEL

Only verified official URLs may be opened.

Prevent arbitrary redirect URLs.

Display:

✓ Verified Official Portal

Government Authority:
<actual authority>

Last Verified:
<actual date>

If verification is unavailable:

⚠ Verification Required

========================================================
PART 10 — PRODUCTION DEPLOYMENT
========================================================

Deploy the ACTUAL application.

Required:

Frontend
Backend
PostgreSQL

Recommended:

Frontend → Vercel
Backend → Render
Database → PostgreSQL

Do not treat localhost as production.

Remove all production references to:

localhost
127.0.0.1

Use production environment variables.

========================================================
PART 11 — PRODUCTION DATABASE
========================================================

Production must use PostgreSQL.

Verify actual persistence for:

Users
Business Profiles
Approvals
Applications
Documents
Compliance
Government Portals
Audit Logs

Test:

Create data
 ↓
Save
 ↓
Logout
 ↓
Login
 ↓
Retrieve data from PostgreSQL

If data disappears, fix it.

Do not use in-memory storage as production persistence.

========================================================
PART 12 — HEALTH & READINESS
========================================================

Create:

GET /health

GET /readiness

/health:

Verify backend is running.

/readiness:

Verify:

Database
Required configuration
Critical services

Do not return healthy if the database is unavailable.

========================================================
PART 13 — FRONTEND/BACKEND CONNECTION AUDIT
========================================================

Inspect EVERY frontend page.

For every:

Button
Form
Link
API call
Dashboard card
Status component

verify that it actually works.

Create an API inventory:

UI Action
 ↓
HTTP Method
 ↓
Endpoint
 ↓
Backend Handler
 ↓
Database
 ↓
Response
 ↓
UI Update

Find and fix:

- dead buttons
- broken links
- 404 APIs
- 500 errors
- incorrect HTTP methods
- disconnected forms
- unused API functions
- hard-coded data
- mock data accidentally used in production

========================================================
PART 14 — END-TO-END TESTING
========================================================

Create REAL E2E tests.

Test:

REGISTER
 ↓
LOGIN
 ↓
CREATE BUSINESS PROFILE
 ↓
SAVE PROFILE
 ↓
REFRESH
 ↓
VERIFY PERSISTENCE
 ↓
AI REGULATORY ANALYSIS
 ↓
IDENTIFY APPROVALS
 ↓
SELECT APPROVAL
 ↓
VIEW REQUIREMENTS
 ↓
UPLOAD DOCUMENT
 ↓
VALIDATE DOCUMENT
 ↓
CALCULATE READINESS
 ↓
GET APPROVAL
 ↓
USER CONFIRMATION
 ↓
OFFICIAL GOVERNMENT PORTAL
 ↓
APPLICATION TRACKING
 ↓
STATUS

Every step must execute successfully.

========================================================
PART 15 — AUTHORIZATION TEST
========================================================

Create:

User A
User B

User A must NOT be able to access:

User B's:

- business profile
- application
- documents
- government records

Test for IDOR.

========================================================
PART 16 — DOCUMENT TESTING
========================================================

Test:

Valid document
Invalid document
Missing document
Expired document
Unsupported format
Oversized document

Verify document results affect Application Readiness dynamically.

========================================================
PART 17 — APPLICATION TRACKING
========================================================

Application tracking must store:

Application ID
Approval
Department
State
Submission Date
Portal
Status
Status Source
Last Updated

Supported statuses:

DRAFT
READY_TO_APPLY
SUBMITTED
UNDER_REVIEW
QUERY_RAISED
APPROVED
REJECTED

Never automatically set APPROVED or REJECTED.

========================================================
PART 18 — AUTOMATED TESTING
========================================================

Make sure a completely clean environment works.

Run:

pip install -r requirements.txt

python -m pip check

python -m pytest --collect-only -q

python -m pytest -q

npm ci

npm run lint

npm run build

Fix all dependency errors.

Fix all test failures.

Fix all frontend build errors.

Do not disable tests to obtain a PASS.

========================================================
PART 19 — CI/CD
========================================================

Create/fix CI/CD.

Every push should execute:

Dependency installation
 ↓
pip check
 ↓
Backend tests
 ↓
Security tests
 ↓
Frontend lint
 ↓
Frontend build

The pipeline must fail when critical tests fail.

========================================================
PART 20 — SECURITY
========================================================

Validate:

Authentication
Authorization
IDOR
CORS
JWT
Rate limiting
File upload
XSS
SQL injection
Open redirect
Secret exposure

Never expose:

API keys
Client secrets
Access tokens
Passwords
OTP

========================================================
PART 21 — PRODUCTION SMOKE TEST
========================================================

After deployment, test the REAL deployed URLs.

Test:

/health
/readiness

Then:

Register
Login
Create Business
Create Application
Upload Document
Validate Document
Calculate Readiness
Open Official Portal
Create Tracking Record
Retrieve Tracking Record
Logout
Login again

All must work against production.

========================================================
PART 22 — API SETU / NSWS PROOF
========================================================

Create:

GOVERNMENT_API_VALIDATION.md

Use ONLY actual results.

Example if authorization is unavailable:

Provider:
API Setu / NSWS

LIVE API:
PENDING OFFICIAL AUTHORIZATION

Authentication:
NOT CONFIGURED

Official Portal Redirect:
PASS

Manual Tracking:
PASS

Do NOT call the API LIVE VERIFIED.

If official credentials are available:

Perform an actual authenticated request.

Record:

HTTP status
timestamp
latency
response validation
endpoint result

Never record secrets.

Only then state:

LIVE API:
VERIFIED

========================================================
PART 23 — PRODUCTION EVIDENCE
========================================================

Create:

PRODUCTION_EVIDENCE.md

Include:

Frontend URL
Backend URL
Database
Deployment status
Commit SHA
Health check
Readiness check
Automated test result
E2E test result
Security test result
Government portal result
API Setu result
Application tracking result

All values must be based on actual execution.

========================================================
PART 24 — REMOVE FALSE CLAIMS
========================================================

Search the entire project for:

"10/10"
"9.5/10"
"LIVE API VERIFIED"
"Government Approved"
"Approval Guaranteed"
"API Connected"
"Production Ready"

Do not display these as facts unless supported by actual validation.

Replace unsupported claims with:

VERIFIED
PASS
PENDING
NOT CONFIGURED
NOT AVAILABLE

based on actual runtime state.

========================================================
PART 25 — FINAL ENGINEERING SCORE
========================================================

Create a dynamic validation score.

Categories:

UI/UX
Backend
Database
Security
API Integration
Government Integration
Testing
Deployment
E2E
Documentation

The score must be based on actual test results.

Do not hard-code:

9.5/10

Target:

9.5/10

But only show 9.5 if the evidence supports it.

========================================================
FINAL ACCEPTANCE CRITERIA
========================================================

The project is ready for the 9.5/10 target when:

✓ Frontend deployed
✓ Backend deployed
✓ PostgreSQL deployed
✓ Database persistence verified
✓ Health check verified
✓ Readiness check verified
✓ Frontend/backend communication verified
✓ No localhost production API
✓ No dead buttons
✓ No disconnected APIs
✓ No fake data in production
✓ Authentication works
✓ Authorization works
✓ IDOR protection works
✓ Document validation works
✓ Dynamic readiness works
✓ Application tracking works
✓ Official government portal redirect works
✓ State portal architecture works
✓ API Setu/NSWS adapter works
✓ Automated tests pass
✓ Clean environment works
✓ Frontend build passes
✓ Security tests pass
✓ Production E2E passes
✓ Government API status is truthful
✓ No fake government approval
✓ No fake LIVE API
✓ Production evidence report generated

FINAL RULE:

Do not improve the project by changing labels or documentation only.

Actually inspect the code.

Actually fix the implementation.

Actually run the tests.

Actually deploy the services.

Actually test the deployed application.

If official API credentials are unavailable, make the integration
production-ready but clearly display:

"API Setu / NSWS LIVE API — PENDING OFFICIAL AUTHORIZATION"

Do NOT fake LIVE API access.

After official authorization is available, use the real credentials,
perform a real authenticated request, validate the response, and
only then change the status to:

"API Setu / NSWS LIVE API — VERIFIED"

IMPLEMENT → TEST → DEPLOY → VERIFY → FIX → RETEST.

At the end, provide a concise report containing:

1. Problems found
2. Problems fixed
3. Tests executed
4. Tests passed/failed
5. Deployment status
6. Government API status
7. Remaining limitations
8. Evidence
9. Final actual score