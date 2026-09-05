# NIECP-AI — FINAL 9.5/10 ENGINEERING PROOF UPGRADE

IMPORTANT:
Work on the EXISTING NIECP-AI application.

Do NOT rebuild the project.
Do NOT create fake government APIs.
Do NOT use hard-coded success responses.
Do NOT mark features as VERIFIED unless they are actually tested.
Do NOT remove existing features.
Do NOT replace real integrations with mocks in production.

OBJECTIVE:

Improve the current project from approximately 9.0/10 to 9.5/10 by
eliminating the remaining gaps in:

1. Real Government API integration
2. Production deployment proof
3. End-to-end production validation

========================================================
PART 1 — REAL GOVERNMENT API INTEGRATION
========================================================

Integrate the existing Government Integration architecture with
official API Setu / NSWS APIs.

Existing API endpoint:

https://beta.api-setu.in/moci/nsws/srv/v1/nsws_document/getDocument

IMPORTANT:

This endpoint requires official authorization.

Do NOT guess the authentication mechanism.
Do NOT invent API credentials.
Do NOT create fake responses.
Do NOT scrape the government portal.

Use the exact authentication, headers, request schema and response
schema provided by the official API documentation/subscription.

Create/maintain:

GovernmentPortalAdapter

NSWSAdapter

APISetuAdapter

========================================================
LIVE API ARCHITECTURE
========================================================

Implement:

NSWS_MODE=redirect
NSWS_MODE=demo
NSWS_MODE=live

REDIRECT MODE:

NIECP-AI
↓
Readiness
↓
User confirmation
↓
Verified official NSWS portal

LIVE MODE:

NIECP-AI
↓
Backend
↓
NSWSAdapter
↓
API Setu
↓
NSWS
↓
Real government response

All government credentials must remain server-side.

Support environment variables:

NSWS_MODE=
NSWS_API_BASE_URL=
NSWS_API_KEY=
NSWS_CLIENT_ID=
NSWS_CLIENT_SECRET=
NSWS_ACCESS_TOKEN=

Never expose them through:

React
Vite
browser JavaScript
localStorage
public GitHub files

========================================================
REAL API VERIFICATION
========================================================

Create:

GET /api/government/nsws/health

The endpoint must perform a real authenticated API connectivity
check when:

NSWS_MODE=live

Return:

VERIFIED

ONLY if the real API responds successfully.

If credentials are missing:

PENDING_AUTHORIZATION

If authentication fails:

AUTHENTICATION_FAILED

If the API is unavailable:

UNAVAILABLE

Never determine the status merely from:

NSWS_MODE=live

========================================================
GET DOCUMENT
========================================================

Implement the real:

getDocument

operation through the backend.

Flow:

User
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
Government response
↓
Secure backend response
↓
Frontend

Validate:

User owns application
User owns document
Application ID valid
Document ID valid

Prevent IDOR.

Do not expose arbitrary government documents.

========================================================
GOVERNMENT STATUS
========================================================

If status is retrieved from a real official API:

source_type = OFFICIAL_API

If retrieved from official portal:

source_type = OFFICIAL_PORTAL

If manually entered:

source_type = USER_ENTERED

Never label manually entered data as official API data.

========================================================
PART 2 — PRODUCTION DEPLOYMENT
========================================================

Deploy the actual application.

Required architecture:

Frontend
↓
Production Backend
↓
Production PostgreSQL

Recommended:

Frontend:
Vercel

Backend:
Render

Database:
PostgreSQL

The exact hosting provider can remain different if already deployed,
but the services must be real production services.

========================================================
PRODUCTION DATABASE
========================================================

Production must use PostgreSQL.

Configure:

DATABASE_URL

Run migrations.

Verify:

Users
Business Profiles
Applications
Approvals
Documents
Government Portals
Compliance
Audit Logs

are stored in PostgreSQL.

Do not use:

SQLite

as the production database.

Do not use temporary in-memory storage.

========================================================
PRODUCTION HEALTH
========================================================

Implement:

/health

/readiness

/health:

Checks application availability.

 /readiness:

Checks:

Database
Required configuration
Required external integrations

must return actual status.

Do not return:

200 healthy

when PostgreSQL is unavailable.

========================================================
PART 3 — FRONTEND → BACKEND VALIDATION
========================================================

Remove every production reference to:

localhost
127.0.0.1
hard-coded development API URLs

Use:

VITE_API_URL

for production API configuration.

Example:

VITE_API_URL=https://<production-backend-domain>

Verify every API request.

Create a complete API inventory:

Frontend action
↓
HTTP method
↓
Endpoint
↓
Backend handler
↓
Database
↓
Response
↓
Frontend rendering

Identify and fix:

Dead buttons
Broken buttons
404 APIs
500 APIs
Wrong HTTP methods
Wrong request schemas
Wrong response schemas
Unused API functions
Disconnected UI

========================================================
PART 4 — REAL END-TO-END TESTING
========================================================

Create production E2E tests.

Do NOT test only static pages.

Test the complete user journey:

REGISTER
↓
LOGIN
↓
BUSINESS PROFILE
↓
CAREER/BUSINESS INFORMATION
↓
AI REGULATORY ANALYSIS
↓
IDENTIFY REQUIRED APPROVALS
↓
SELECT APPROVAL
↓
VIEW REQUIREMENTS
↓
UPLOAD DOCUMENTS
↓
DOCUMENT VALIDATION
↓
APPLICATION READINESS
↓
CONTINUE TO GOVERNMENT APPLICATION
↓
OFFICIAL PORTAL CONFIRMATION
↓
OFFICIAL GOVERNMENT PORTAL
↓
APPLICATION ID
↓
APPLICATION TRACKING
↓
STATUS
↓
COMPLIANCE MONITORING

Every step must actually work.

========================================================
E2E DATABASE PROOF
========================================================

Verify that information created in the frontend is persisted.

Example:

Create Business Profile
↓
Save
↓
Refresh browser
↓
Retrieve from backend
↓
Retrieve from PostgreSQL
↓
Display same data

Do not use frontend-only state as permanent storage.

========================================================
AUTHENTICATION E2E
========================================================

Test:

Registration
Login
Logout
Invalid password
Expired token
Unauthorized endpoint
Protected endpoint

Test:

User A
cannot access
User B's:

Applications
Documents
Business profile
Government records

Prevent IDOR.

========================================================
APPLICATION TRACKING E2E
========================================================

Create a real application.

Verify:

Application ID
Approval
Department
State
Submission date
Portal

Then verify supported statuses:

DRAFT
READY_TO_APPLY
SUBMITTED
UNDER_REVIEW
QUERY_RAISED
APPROVED
REJECTED

Important:

APPROVED and REJECTED must never be generated by NIECP-AI itself.

They must come from:

OFFICIAL_API
OFFICIAL_PORTAL
or explicitly USER_ENTERED

with the correct source label.

========================================================
DOCUMENT E2E
========================================================

Test:

Valid document
Invalid document
Expired document
Missing document
Unsupported format
Oversized document

Verify the result affects:

Application Readiness

dynamically.

Do not hard-code:

91%
85%
90%

========================================================
READINESS E2E
========================================================

Example:

Initial:

Application Readiness
40%

Upload required document.

Expected:

Application Readiness
increases.

Remove/expire required document.

Expected:

Application Readiness
decreases.

The calculation must come from actual application data.

========================================================
GOVERNMENT PORTAL E2E
========================================================

Before redirect:

display:

"You are about to continue on the official government portal."

Buttons:

CONTINUE TO OFFICIAL PORTAL
CANCEL

Only verified government URLs may be used.

Prevent:

open redirect
arbitrary URL injection
unverified portal redirect

========================================================
PART 5 — AUTOMATED TESTING
========================================================

Ensure clean installation works.

From a fresh environment:

pip install -r requirements.txt

Then:

python -m pip check

Then:

python -m pytest --collect-only -q

Then:

python -m pytest -q

The test environment must automatically provide all declared
dependencies.

Specifically verify:

slowapi

is installed through requirements.

Do not manually install it after dependency installation.

========================================================
FRONTEND TEST
========================================================

Run:

npm ci

npm run lint

npm run build

Fix all:

TypeScript errors
Lint errors
Build errors
Broken imports

Do not disable linting.

========================================================
PART 6 — CI/CD
========================================================

Create or fix CI/CD.

Every push must run:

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

CI must fail if critical tests fail.

Do not create a fake green pipeline.

========================================================
PART 7 — SECURITY VALIDATION
========================================================

Test:

Authentication
Authorization
IDOR
Open redirect
SQL injection
XSS
File upload security
Rate limiting
JWT security
CORS
Secret exposure

Verify:

429

for rate-limit violations where applicable.

Ensure secrets are not present in:

GitHub
frontend bundles
logs
browser local storage

========================================================
PART 8 — PRODUCTION EVIDENCE
========================================================

Create:

PRODUCTION_EVIDENCE.md

Include actual evidence:

Frontend URL
Backend URL
Database type
Deployment timestamp
Commit SHA
Health check result
Readiness result
Test count
Passed tests
Failed tests
E2E results
Security results
Government integration result

Example:

Frontend:
PASS

Backend:
PASS

PostgreSQL:
PASS

Health:
PASS

Readiness:
PASS

Pytest:
99 passed

Frontend build:
PASS

E2E:
PASS

NSWS Redirect:
PASS

NSWS LIVE API:
PENDING OFFICIAL AUTHORIZATION

Do not fabricate numbers.

========================================================
PART 9 — DEPLOYMENT SMOKE TEST
========================================================

After deployment, execute:

GET /health

GET /readiness

Login

Create profile

Create application

Upload document

Calculate readiness

Open government portal

Create tracking record

Retrieve application

Logout

Every operation must be tested against the deployed system.

========================================================
PART 10 — NO FALSE STATUS
========================================================

The dashboard must use dynamic validation.

Allowed:

PASS
FAIL
PENDING
NOT_CONFIGURED

Never use static:

PASS

just because a feature exists in code.

For example:

LIVE GOVERNMENT API

must show:

PENDING OFFICIAL AUTHORIZATION

until a real authorized request succeeds.

After successful real API request:

LIVE GOVERNMENT API
✓ VERIFIED

========================================================
PART 11 — FINAL VALIDATION DASHBOARD
========================================================

Create:

Engineering Validation Dashboard

Display:

Dependencies
Backend Tests
Frontend Tests
Security Tests
PostgreSQL
Deployment
E2E
Government Portal
NSWS API
API Setu
Application Tracking

Each result must link to evidence.

========================================================
PART 12 — FINAL PROJECT SCORE
========================================================

Do not hard-code:

9.5/10

Calculate the score from actual validation.

Target:

9.5/10

The score should improve only when actual engineering evidence
supports it.

========================================================
FINAL ACCEPTANCE CRITERIA
========================================================

The project reaches the 9.5/10 target only when:

✓ Production frontend deployed
✓ Production backend deployed
✓ PostgreSQL production database working
✓ Database migrations working
✓ Health check working
✓ Readiness check working
✓ Frontend/backend connection verified
✓ No localhost production URLs
✓ Automated tests pass
✓ Clean environment installation works
✓ SlowAPI dependency works
✓ Security tests pass
✓ E2E tests pass against deployed application
✓ Application tracking works
✓ Document validation works
✓ Readiness calculation works dynamically
✓ Government portal redirects work
✓ State portal integration works
✓ API Setu/NSWS adapter is production-ready
✓ LIVE API verification is based on real API response
✓ No fake government API
✓ No fake government approval
✓ No hard-coded success status
✓ No dead buttons
✓ No disconnected APIs
✓ No exposed secrets
✓ Production evidence report generated

IMPORTANT FINAL RULE:

If official API credentials are not available, do NOT attempt to
fake LIVE integration.

Instead make the project:

"API Setu / NSWS LIVE INTEGRATION READY
PENDING OFFICIAL AUTHORIZATION"

and ensure REDIRECT_MODE works completely.

After official credentials are provided, enable LIVE_API_MODE and
perform a real authenticated API request.

IMPLEMENT.
TEST.
DEPLOY.
VERIFY.
FIX.
RETEST.

Do not merely modify documentation or UI status labels.