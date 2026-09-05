# NIECP-AI — FINAL 9.5/10 PRODUCTION-CANDIDATE MASTER PROMPT

IMPORTANT:
This is an IMPROVEMENT task for the EXISTING NIECP-AI application.

DO NOT rebuild the project from scratch.
DO NOT replace working features.
DO NOT create fake government APIs.
DO NOT use mock data where real data is required.
DO NOT claim a feature is working unless it has actually been tested.

The objective is to make the existing application a highly reliable,
production-candidate system with a target evaluation score of 9.5/10.

==================================================
1. FIRST: FULL CODEBASE AUDIT
==================================================

Before changing anything, inspect the complete existing codebase.

Analyze:

- Frontend
- Backend
- Database
- Authentication
- Authorization/RBAC
- API routes
- AI integration
- Government integration
- NSWS integration
- State portal integration
- Approval engine
- Requirements engine
- Document management
- Application tracking
- Compliance
- Notifications
- Government schemes
- Dashboard
- Admin functionality
- Environment configuration
- Docker
- Deployment configuration
- Tests
- CI/CD

Create an internal checklist:

FEATURE
CURRENT IMPLEMENTATION
CONNECTED API
DATABASE CONNECTION
REAL DATA
MOCK DATA
HARDCODED DATA
DEAD BUTTON
ERROR
SECURITY ISSUE
PRODUCTION ISSUE
REQUIRED FIX

Do not assume the previous implementation is correct.
Verify it from the actual code.

==================================================
2. ZERO DEAD BUTTONS
==================================================

Test every important button.

Especially:

- Register
- Login
- Create Business
- Save Business
- Generate Regulatory Roadmap
- Analyze Approvals
- View Approval
- Check Requirements
- Upload Document
- Delete Document
- Check Readiness
- Fix Requirement
- Get Approval
- Continue to Official Portal
- Track Application
- Add Application
- Refresh Status
- Add Government Query
- Resolve Query
- Compliance
- Government Schemes
- Notifications
- Ask Copilot
- Logout

Every button must:

A) perform its actual intended action

OR

B) clearly explain why the feature is unavailable.

No silent failures.
No buttons that only change UI state without performing the intended backend action.

==================================================
3. REMOVE FAKE/MOCK PRODUCTION DATA
==================================================

Search the entire project for:

- mock
- dummy
- fake
- sample
- placeholder
- hardcoded
- test data
- static response

For every occurrence determine whether it is:

DEMO DATA
TEST DATA
REAL APPLICATION DATA
REAL GOVERNMENT DATA

Demo/test data must NEVER be presented as real government information.

Production screens must use:

- Database data
- Real API data
- Verified regulatory dataset
- Official government portal information

If an external service is unavailable, clearly show:

"External integration unavailable"

instead of fabricating a response.

==================================================
4. REMOVE UNSAFE HARDCODED VALUES
==================================================

Find hardcoded:

- API URLs
- database URLs
- credentials
- secrets
- JWT keys
- government endpoints
- frontend URLs
- backend URLs

Move production configuration to environment variables.

Use:

VITE_API_URL
DATABASE_URL
JWT_SECRET_KEY
CORS_ORIGINS
OPENAI_API_KEY
NSWS_API_BASE_URL
NSWS_API_KEY
NSWS_CLIENT_ID
NSWS_CLIENT_SECRET

Never expose secrets in frontend code.

==================================================
5. FRONTEND PRODUCTION BUILD
==================================================

Make the frontend build successfully.

Run:

npm ci
npm run lint
npm run build

Fix:

- TypeScript errors
- Missing dependencies
- Missing type definitions
- Broken imports
- Incorrect component props
- Invalid routes
- Unused/broken modules
- Build configuration problems

Do NOT simply disable TypeScript checking.

Final requirement:

npm run build = PASS

with zero critical errors.

==================================================
6. REMOVE LOCALHOST PRODUCTION RISK
==================================================

Never allow production to silently fall back to:

http://localhost:8000

Development:

VITE_API_URL=http://localhost:8000

Production:

VITE_API_URL=https://REAL-BACKEND-DOMAIN

If production VITE_API_URL is missing:

FAIL CLEARLY.

Do not silently use localhost.

==================================================
7. BACKEND CLEAN INSTALL
==================================================

Create a clean Python environment and verify:

pip install -r requirements.txt

Then test all imports.

Make sure dependencies such as:

FastAPI
Uvicorn
SQLAlchemy
Pydantic
python-jose
PostgreSQL driver
Alembic
HTTPX
Pytest

are correctly installed and version compatible.

Fix requirements.txt.

The backend must start successfully in a clean environment.

==================================================
8. DATABASE — PRODUCTION POSTGRESQL
==================================================

Use PostgreSQL for production.

Development may use SQLite if already supported.

Production must use:

DATABASE_URL=postgresql+...

Verify:

- User data
- Business data
- Approvals
- Requirements
- Documents
- Applications
- Application status history
- Government queries
- Compliance
- Notifications
- Schemes
- Audit logs

persist correctly.

Test:

Create data
↓
Restart backend
↓
Login again
↓
Data remains

No important production data may exist only in memory.

==================================================
9. DATABASE MIGRATIONS
==================================================

Use Alembic or the existing migration system.

Verify:

Fresh database:
migration succeeds

Existing database:
upgrade succeeds

No destructive migration without explicit intent.

Run:

alembic upgrade head

and verify the application starts successfully afterward.

==================================================
10. AUTHENTICATION + SECURITY
==================================================

Test:

Register
Login
Invalid login
Logout
Expired token
Invalid token
Missing token

Expected:

Correct 401/403 responses.

Implement secure password hashing.

Never store plain-text passwords.

==================================================
11. RBAC + DATA ISOLATION
==================================================

Create test users:

User A
User B
Admin

Verify:

User A cannot access User B data.

Test:

Business
Documents
Applications
Queries
Compliance
Notifications

Do this at the BACKEND/API level.

Do not rely only on hidden frontend buttons.

Prevent IDOR vulnerabilities.

==================================================
12. DOCUMENT SECURITY
==================================================

Validate:

- File extension
- MIME type
- File size
- Filename
- File signature where appropriate
- Ownership
- Download authorization

Reject:

../../file.pdf

and other path traversal attempts.

Users may only access their own documents unless authorized by role.

==================================================
13. DYNAMIC APPLICATION READINESS
==================================================

Readiness must NOT be a hardcoded number.

Calculate from actual:

Eligibility
+
Required Documents
+
Business Information
+
Compliance

Example:

Eligibility 100%
Documents 85%
Business Data 100%
Compliance 90%

Then calculate the final readiness dynamically.

Test:

Missing document
↓
Readiness decreases

Upload document
↓
Readiness increases

Invalid/expired document
↓
Readiness changes appropriately

==================================================
14. APPROVAL ENGINE
==================================================

Approval recommendations must depend on actual:

Industry
Business type
Business activity
State
Location
Scale
Applicable regulations

Do not return the same approvals for every business.

Show:

Approval
Why it applies
Authority
Requirements
Estimated process information if verified
Official source
Official URL
Verification status
Last verified date

==================================================
15. GOVERNMENT PORTAL INTEGRATION
==================================================

Maintain the GovernmentPortalAdapter architecture.

Required modes:

LIVE_API
REDIRECT
MANUAL
DEMO

Do NOT fabricate LIVE_API.

If official API credentials are available:

Use LIVE_API.

If not:

Use REDIRECT.

If status API is unavailable:

Use MANUAL TRACKING.

The UI must clearly display the actual mode.

Example:

Official Government Integration
Mode: REDIRECT
Status: Verified Official Portal

==================================================
16. NSWS INTEGRATION
==================================================

Maintain:

NSWSAdapter

with:

getApprovals()
getApprovalDetails()
getOfficialApplicationUrl()
getApplicationStatus()

If officially authorized API credentials are provided:

configure:

NSWS_MODE=live_api

If not:

NSWS_MODE=redirect

Never pretend that redirect mode is a live API.

Never create fake government responses.

==================================================
17. GOVERNMENT REQUIREMENTS
==================================================

For every requirement show its source.

Allowed:

OFFICIAL_API
OFFICIAL_PORTAL
VERIFIED_DATASET
MANUAL_VERIFICATION

Never label static internal information as:

"Live Government Data"

unless it actually came from a live government API.

==================================================
18. REAL GOVERNMENT STATUS
==================================================

If an authorized government status API exists:

Application ID
↓
Government API
↓
Current Status
↓
Database
↓
Dashboard

Store:

Status
Timestamp
Source
Synchronization time
Status history

If the API is unavailable:

Display:

MANUAL TRACKING

Last user-entered status:
XXXX

Last updated:
DATE/TIME

[Check Official Government Portal]

Never fabricate real-time status.

==================================================
19. GET APPROVAL FLOW
==================================================

The complete flow must be:

Business Profile
↓
AI/Rule Analysis
↓
Approval Selection
↓
Eligibility
↓
Requirements
↓
Documents
↓
Readiness
↓
User Confirmation
↓
GET APPROVAL
↓
Official Government Portal
↓
User submits application externally
↓
Application ID
↓
NIECP Application Tracker

Before redirect:

Show:

"You are about to continue on the official government portal."

Buttons:

Continue to Official Portal
Cancel

==================================================
20. APPLICATION TRACKING
==================================================

Support:

DRAFT
READY_TO_APPLY
SUBMITTED
UNDER_REVIEW
QUERY_RAISED
APPROVED
REJECTED

Store:

Application ID
Approval
Department
Submission date
Portal
Current status
Last updated
Status history

Manual mode must work correctly.

Live mode must only activate when a real authorized API is connected.

==================================================
21. GOVERNMENT QUERY WORKFLOW
==================================================

Implement:

Application
↓
Government Query
↓
Notification
↓
User response
↓
Document upload
↓
Query resolution

All records must persist.

==================================================
22. COMPLIANCE ENGINE
==================================================

Compliance must calculate from real records.

Support:

Completed
Due
Expiring
Overdue
Expired

Dashboard and notifications must update dynamically.

Do not hardcode compliance scores.

==================================================
23. AI COPILOT
==================================================

If a real AI API key is configured:

Use the real AI provider through the backend.

The AI must receive relevant business context:

Industry
State
Business type
Approvals
Requirements
Documents
Readiness
Applications
Compliance

If AI provider is unavailable:

Use a rule-based contextual fallback.

Clearly label:

"Rule-based assistance"

Do NOT pretend the fallback is an LLM.

==================================================
24. AI SECURITY
==================================================

Never put:

OPENAI_API_KEY

in frontend code.

All AI requests must go through backend.

Add:

- Timeout
- Retry where appropriate
- Rate limiting
- Error handling
- Cost protection

==================================================
25. GOVERNMENT API FAILURE HANDLING
==================================================

If external API:

- Times out
- Returns 500
- Returns invalid data
- Rate limits
- Is unavailable

Do not crash the application.

Show:

"Government service temporarily unavailable."

Use:

Last verified data

only when clearly marked with its timestamp.

Then provide:

Check Official Government Portal

==================================================
26. PRODUCTION ERROR HANDLING
==================================================

Never expose:

- Stack traces
- Database errors
- API secrets
- Internal paths
- JWT secrets
- Infrastructure information

Create consistent API error responses.

==================================================
27. CORS
==================================================

Development:

localhost allowed.

Production:

Only the actual frontend domain.

Never use:

Access-Control-Allow-Origin: *

with credentials.

==================================================
28. RATE LIMITING
==================================================

Protect:

Login
Registration
AI Copilot
Document upload
Government API synchronization
Expensive operations

Use appropriate rate limits.

Return:

429 Too Many Requests

when necessary.

==================================================
29. HEALTH CHECKS
==================================================

Implement:

/health
/readiness

Health:

Application running.

Readiness:

Critical dependencies available.

Do not expose secrets.

==================================================
30. MONITORING
==================================================

Configure real production monitoring.

Monitor:

- HTTP 5xx
- Backend crashes
- Database failures
- AI failures
- Government API failures
- Slow requests
- Authentication failures

Do not claim monitoring is active if only an empty SENTRY_DSN exists.

==================================================
31. BACKUPS
==================================================

Configure actual PostgreSQL backups.

Define:

Backup frequency
Retention
Recovery process

Perform at least one restore test in staging.

Only mark backup:

VALIDATED

after a real restore test.

==================================================
32. DOCKER
==================================================

Make Docker deployment reproducible.

Run:

docker compose config
docker compose build
docker compose up

Fix all missing:

- nginx configuration
- Dockerfiles
- environment configuration
- volumes
- networking
- health checks

Do not reference files that don't exist.

Do not use development servers in production.

==================================================
33. HTTPS
==================================================

Production must use HTTPS.

Do not include fake SSL certificates.

Use the hosting provider's HTTPS or legitimate TLS certificates.

Verify:

HTTP
↓
HTTPS

where appropriate.

==================================================
34. CI/CD
==================================================

Create a CI pipeline that runs:

Backend installation
Backend tests
Frontend installation
Frontend lint
Frontend build
Security checks

Build must fail when critical tests fail.

==================================================
35. END-TO-END TEST
==================================================

Test the REAL DEPLOYED APPLICATION.

Not only localhost.

Perform:

Register
↓
Login
↓
Create Business
↓
Select Industry
↓
Select State
↓
Generate Regulatory Roadmap
↓
Select Approval
↓
View Requirements
↓
Upload Documents
↓
Readiness Calculation
↓
Get Approval
↓
Official Government Portal
↓
Application ID
↓
Application Tracking
↓
Government Query
↓
Compliance
↓
Government Scheme
↓
AI Copilot
↓
Notifications
↓
Logout
↓
Login
↓
Verify persistence

Every step must pass.

==================================================
36. MOBILE TEST
==================================================

Test:

375px
390px
768px
1024px
1440px

Fix:

- Overflow
- Broken tables
- Broken modals
- Sidebar problems
- Form problems
- Hidden buttons
- Text clipping

==================================================
37. ACCESSIBILITY
==================================================

Verify:

- Labels
- Keyboard navigation
- Focus states
- Semantic buttons
- Accessible dialogs
- Error messages
- Alt text

==================================================
38. PERFORMANCE
==================================================

Check:

Dashboard
Business Profile
Approval Analysis
Readiness
Applications
Compliance

Avoid unnecessary API calls.

Add pagination where required.

Fix obvious N+1 queries.

==================================================
39. FINAL DEPLOYMENT
==================================================

Deploy:

Frontend
Backend
PostgreSQL

Use:

Production environment variables
HTTPS
Secure CORS
Production database
Monitoring
Backups

Do not call the application production-ready until deployment succeeds.

==================================================
40. FINAL VALIDATION MATRIX
==================================================

Generate:

| Area | Result |
|---|---|
| Frontend build | PASS/FAIL |
| Backend startup | PASS/FAIL |
| Backend tests | PASS/FAIL |
| PostgreSQL | PASS/FAIL |
| Authentication | PASS/FAIL |
| RBAC | PASS/FAIL |
| IDOR protection | PASS/FAIL |
| Document security | PASS/FAIL |
| Approval engine | PASS/FAIL |
| Readiness engine | PASS/FAIL |
| Compliance | PASS/FAIL |
| Application tracking | PASS/FAIL |
| Government redirect | PASS/FAIL |
| Government requirements | PASS/FAIL |
| Government live API | PASS/PENDING AUTHORIZATION |
| Government live status | PASS/PENDING AUTHORIZATION |
| AI | PASS/FALLBACK |
| Notifications | PASS/FAIL |
| Monitoring | PASS/FAIL |
| Backup/restore | PASS/FAIL |
| HTTPS | PASS/FAIL |
| CI/CD | PASS/FAIL |
| E2E deployment test | PASS/FAIL |

==================================================
41. NO FALSE CLAIMS
==================================================

This rule is mandatory.

Never claim:

"Real Government API Connected"

unless an actual authorized API request was successfully executed.

Never claim:

"Real-time Government Status"

unless the status came from an actual authorized government API.

Never claim:

"Production Ready"

unless the deployed application passed the required tests.

Never claim:

"100%"

without evidence.

==================================================
42. FINAL SCORE
==================================================

After all fixes calculate:

Concept
UI/UX
Functionality
Backend
Database
Security
AI
Government Integration
Deployment
Testing
Performance
Reliability
Project Description Alignment

Give each:

0–10

Then calculate the actual overall score.

Target:

9.5/10

Do not artificially increase the score.

==================================================
43. FINAL OUTPUT
==================================================

At completion provide:

1. Problems discovered
2. Root causes
3. Files changed
4. Features fixed
5. APIs connected
6. APIs unavailable
7. Tests executed
8. Tests passed
9. Tests failed
10. Security issues fixed
11. Deployment URL
12. Database status
13. Government integration status
14. AI integration status
15. Monitoring status
16. Backup status
17. Remaining external dependencies
18. Final score
19. Production classification

Use one of:

NOT READY
DEMO READY
COMPETITION READY
PRODUCTION CANDIDATE
PRODUCTION READY

If government API authorization is still unavailable, use:

PRODUCTION CANDIDATE — GOVERNMENT API AUTHORIZATION PENDING

Do not penalize the architecture for an external authorization dependency, but do not pretend the API is live.

==================================================
FINAL SUCCESS CONDITION
==================================================

The final NIECP-AI application must be:

REAL
CONNECTED
TESTED
SECURE
DEPLOYABLE
PERSISTENT
RESPONSIVE
AUDITABLE
AND ALIGNED WITH THE PROJECT DESCRIPTION.

Priority order:

1. Fix real bugs
2. Fix production build
3. Fix backend dependencies
4. Fix database
5. Fix security
6. Fix API connections
7. Fix deployment
8. Run E2E tests
9. Add monitoring
10. Validate backup/restore
11. Only then improve UI

Do not add unnecessary features until all existing core functionality works.

TARGET:

⭐ 9.5/10 PRODUCTION-CANDIDATE QUALITY