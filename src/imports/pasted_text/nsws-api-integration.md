# NIECP-AI — API SETU / NSWS REAL DOCUMENT API INTEGRATION

IMPORTANT:
Integrate the existing NIECP-AI application with the official API Setu / NSWS API.

DO NOT create a fake government API.
DO NOT mock successful government responses in production.
DO NOT hardcode government documents.
DO NOT expose API credentials in frontend code.
DO NOT claim LIVE integration until a real authorized API request succeeds.

Official endpoint currently provided for integration:

https://beta.api-setu.in/moci/nsws/srv/v1/nsws_document/getDocument

This endpoint currently returns 401 Unauthorized without proper authorization.
Therefore implement the integration so that it is LIVE-API READY and uses real credentials when provided.

==================================================
1. CREATE NSWS API ADAPTER
==================================================

Create:

backend/integrations/government/nsws_adapter.py

Implement:

class NSWSAdapter:

    async def get_document(
        self,
        application_id: str,
        document_id: str
    ):
        pass

Also support:

    async def get_approval_details():
        pass

    async def get_requirements():
        pass

    async def get_application_status():
        pass

Keep all NSWS/API Setu communication inside this adapter.

Do NOT call API Setu directly from React.

==================================================
2. CONFIGURATION
==================================================

Create server-side environment configuration:

APISETU_BASE_URL=https://beta.api-setu.in

NSWS_DOCUMENT_ENDPOINT=/moci/nsws/srv/v1/nsws_document/getDocument

NSWS_MODE=redirect

APISETU_API_KEY=
APISETU_CLIENT_ID=
APISETU_CLIENT_SECRET=
APISETU_ACCESS_TOKEN=

Never put these credentials in:

React
JavaScript
HTML
localStorage
GitHub
public configuration

==================================================
3. AUTHENTICATION
==================================================

Implement authentication according to the official API Setu/NSWS
documentation provided for the subscribed API.

Do NOT guess authentication headers.

Do NOT invent:

Authorization tokens
API keys
client secrets

If the official API documentation specifies:

Bearer token
API key
OAuth
client credentials

implement exactly the documented mechanism.

Store credentials only in server-side environment variables or
production secret management.

==================================================
4. GET DOCUMENT FLOW
==================================================

Implement:

User
 ↓
NIECP-AI Application
 ↓
Application ID
 ↓
Document ID
 ↓
NIECP-AI Backend
 ↓
NSWSAdapter
 ↓
API Setu
 ↓
NSWS getDocument
 ↓
Government Response
 ↓
NIECP-AI Backend
 ↓
Frontend

The frontend must never directly call:

https://beta.api-setu.in/...

==================================================
5. BACKEND ENDPOINT
==================================================

Create:

GET /api/government/nsws/documents/{document_id}

The endpoint must:

1. Authenticate the logged-in user
2. Verify the application belongs to the user
3. Validate application_id
4. Validate document_id
5. Call NSWSAdapter
6. Handle API response
7. Return sanitized response

Do NOT allow users to request arbitrary documents belonging to
other applications.

Prevent IDOR.

==================================================
6. DOCUMENT RESPONSE
==================================================

Do not assume the API response structure.

Parse the actual response according to the official API documentation.

Support appropriate fields such as:

document_id
application_id
document_name
document_type
document_status
document_url
document_data
created_at
updated_at

Only use fields actually returned by the API.

If the API returns binary/base64 content:

handle it securely.

Do not expose sensitive government documents unnecessarily.

==================================================
7. SECURITY
==================================================

Implement:

Authentication
Authorization
Input validation
Rate limiting
Request timeout
Error handling
Audit logging

Prevent:

SQL injection
IDOR
Path traversal
Open redirect
Unauthorized document access

Never log:

API keys
Client secrets
Access tokens
Passwords
OTP
Sensitive document contents

==================================================
8. ERROR HANDLING
==================================================

Handle:

200
400
401
403
404
408
409
429
500
502
503

For:

401 Unauthorized

display:

"Government API authorization is required or has expired."

Do NOT display:

"Government API is broken."

For:

403

display:

"Access to this government resource is not authorized."

For:

404

display:

"Government document was not found."

For:

429

display:

"Government API request limit reached. Please try again later."

==================================================
9. API UNAVAILABLE FALLBACK
==================================================

If:

NSWS_MODE=redirect

do NOT call the unavailable LIVE API.

Use:

Official NSWS Portal

instead.

Display:

"Continue on Official Government Portal"

For application tracking:

MANUAL TRACKING MODE

must remain available.

==================================================
10. LIVE API MODE
==================================================

Support:

NSWS_MODE=live

When configured:

NSWSAdapter
 ↓
API Setu
 ↓
NSWS API

Use the actual credentials supplied by API Setu.

Do not activate LIVE mode simply because the environment variable
says "live".

Perform an API health/authentication check.

If credentials are invalid:

LIVE API STATUS = AUTHENTICATION_FAILED

If credentials are missing:

LIVE API STATUS = PENDING_AUTHORIZATION

If the real API responds successfully:

LIVE API STATUS = VERIFIED

==================================================
11. API HEALTH CHECK
==================================================

Create:

GET /api/government/nsws/health

Return:

{
    "provider": "API Setu / NSWS",
    "mode": "LIVE",
    "status": "VERIFIED",
    "last_checked": "..."
}

Only return:

VERIFIED

after an actual authorized API request succeeds.

Possible statuses:

VERIFIED
PENDING_AUTHORIZATION
AUTHENTICATION_FAILED
UNAVAILABLE
REDIRECT_MODE

Never hardcode VERIFIED.

==================================================
12. ADMIN API STATUS
==================================================

Add an admin dashboard:

Government API Integration

Display:

Provider:
API Setu / NSWS

Endpoint:
NSWS Document API

Mode:
LIVE / REDIRECT

Authorization:
VERIFIED / PENDING

Last Successful Request:
DATE/TIME

Last Error:
ERROR

API Health:
HEALTHY / UNAVAILABLE

Do not expose API credentials.

==================================================
13. APPLICATION TRACKING
==================================================

Connect NSWS document retrieval with:

Application Tracking.

Flow:

Application
 ↓
Application ID
 ↓
Government Portal
 ↓
Government submission
 ↓
NSWS reference
 ↓
Application tracking
 ↓
Document retrieval
 ↓
Government status

Store:

application_id
government_reference_id
portal
state
approval
status
status_source
last_updated

Do not fabricate government status.

==================================================
14. GOVERNMENT STATUS SOURCE
==================================================

If status comes from the real NSWS API:

status_source = OFFICIAL_API

If manually entered:

status_source = USER_ENTERED

If retrieved from official portal:

status_source = OFFICIAL_PORTAL

Never label user-entered status as OFFICIAL_API.

==================================================
15. DOCUMENT SECURITY
==================================================

Government documents may contain sensitive information.

Implement:

Access control
Secure storage
Encryption where applicable
Short-lived access URLs
Audit logging
No public document URLs

A user can access only documents belonging to their own application.

==================================================
16. API RETRY
==================================================

Implement safe retry logic for temporary failures:

502
503
504

Use exponential backoff.

Do NOT retry:

401
403
400

without correcting the underlying authorization/request issue.

Respect API rate limits.

==================================================
17. TIMEOUT
==================================================

Set a reasonable HTTP timeout.

The frontend must never hang indefinitely waiting for API Setu.

Return a controlled error when timeout occurs.

==================================================
18. TEST MODE
==================================================

Create:

NSWS_MODE=test

Test behavior without contacting the real government API.

However:

test mode must be clearly identified.

Do NOT use test mode to claim:

LIVE API VERIFIED.

==================================================
19. AUTOMATED TESTS
==================================================

Create:

tests/integrations/test_nsws_adapter.py

Test:

✓ Configuration loading
✓ Missing credentials
✓ Authentication failure
✓ Unauthorized response
✓ Successful response
✓ 404 response
✓ 429 response
✓ Timeout
✓ API unavailable
✓ Response validation
✓ User authorization
✓ IDOR protection
✓ Document access
✓ Status source

Tests must not fake a LIVE government success.

Use controlled test fixtures only for automated unit tests.

Clearly distinguish:

UNIT TEST
INTEGRATION TEST
LIVE API TEST

==================================================
20. LIVE API TEST
==================================================

Create:

tests/integrations/test_nsws_live.py

This test must run ONLY when:

NSWS_MODE=live

and valid credentials exist.

Otherwise:

SKIP WITH REASON:

"Official NSWS/API Setu credentials are not configured."

Do not convert this into a fake PASS.

When credentials exist:

perform a real API request.

Record:

HTTP status
response validation
latency
timestamp

Never record credentials or sensitive document data.

==================================================
21. FRONTEND UI
==================================================

In the approval/application page add:

Government Integration Status

Example:

✓ API Setu / NSWS
Official Integration

Mode:
REDIRECT

or:

✓ API Setu / NSWS
LIVE API VERIFIED

or:

⚠ API Authorization Required

Do not display LIVE API VERIFIED unless backend health check
actually confirms it.

==================================================
22. DOCUMENT BUTTON
==================================================

Add:

"View Government Document"

The button must:

1. Verify user authentication
2. Verify application ownership
3. Verify document ownership
4. Request backend document endpoint
5. Display document securely

If API is unavailable:

"Document retrieval is currently unavailable.
Continue to the official NSWS portal."

==================================================
23. OFFICIAL PORTAL FALLBACK
==================================================

When LIVE API is unavailable:

display:

"Continue to Official NSWS Portal"

Before redirect:

show:

"You are leaving NIECP-AI and continuing on the official
government portal."

Buttons:

CONTINUE
CANCEL

Only use verified official government URLs.

==================================================
24. NO GOVERNMENT AUTHORITY CLAIM
==================================================

NIECP-AI must never state:

"Government approval granted by NIECP-AI"

"Government document issued by NIECP-AI"

"Approval guaranteed"

Instead:

"Government document retrieved from official API"

"Government status retrieved from official source"

"Final approval is determined by the relevant government authority."

==================================================
25. AUDIT LOG
==================================================

Record:

user_id
application_id
document_id
provider
endpoint
timestamp
result
status_code

Never record:

API secret
access token
password
OTP
full sensitive document content

==================================================
26. PRODUCTION CONFIGURATION
==================================================

Development:

NSWS_MODE=test

Staging:

NSWS_MODE=redirect

Production after official authorization:

NSWS_MODE=live

Do not automatically switch production to LIVE without valid
credentials.

==================================================
27. DEPLOYMENT VALIDATION
==================================================

After implementation:

Install dependencies in a clean environment.

Run:

python -m pip check

python -m pytest -q

npm run lint

npm run build

Then deploy backend.

Run:

GET /health
GET /readiness
GET /api/government/nsws/health

Verify database connectivity.

==================================================
28. REAL API VERIFICATION
==================================================

If official API credentials are provided:

perform a REAL request against:

https://beta.api-setu.in/moci/nsws/srv/v1/nsws_document/getDocument

using the official documented authentication and request schema.

Verify:

HTTP response
authentication
request validation
response parsing
error handling
security
database integration
frontend display

If credentials are NOT provided:

do not pretend the API is live.

Report:

"API Setu/NSWS LIVE API:
PENDING OFFICIAL AUTHORIZATION"

==================================================
29. FINAL REPORT
==================================================

Create:

NSWS_API_INTEGRATION_REPORT.md

Include:

Provider
Endpoint
Integration Mode
Authentication Status
Last Successful Request
HTTP Status
Test Results
Security Tests
Fallback Mode
Deployment Status

Example:

API Setu / NSWS
----------------
Mode: REDIRECT
Authentication: PENDING AUTHORIZATION
LIVE API: NOT YET VERIFIED
Official Portal Redirect: VERIFIED
Manual Tracking: VERIFIED
Security Tests: PASS

If real credentials are provided and a real request succeeds:

Mode: LIVE
Authentication: VERIFIED
LIVE API: VERIFIED

==================================================
30. FINAL ACCEPTANCE CRITERIA
==================================================

The implementation is complete when:

✓ API Setu adapter exists
✓ NSWS adapter exists
✓ getDocument integration exists
✓ Backend handles API calls
✓ Frontend never exposes API credentials
✓ Authentication is implemented according to official documentation
✓ API errors are handled
✓ Rate limiting remains active
✓ IDOR protection exists
✓ Document access is authorized
✓ Application tracking is connected
✓ Official portal fallback works
✓ State portal architecture remains functional
✓ Automated tests execute
✓ Clean environment works
✓ Production configuration exists
✓ LIVE API mode is ready
✓ No fake government API is used
✓ No fake government approval is generated
✓ LIVE status is shown only after a real authorized API request

FINAL RULE:

If API Setu/NSWS has not yet provided credentials/access:

DO NOT claim LIVE API integration.

Show:

"API Setu / NSWS Integration Ready
LIVE ACCESS: PENDING OFFICIAL AUTHORIZATION"

Once official credentials are supplied, the same adapter must be
able to switch to:

"API Setu / NSWS LIVE API VERIFIED"

without rewriting the application.

IMPLEMENT THIS NOW.
RUN ALL AVAILABLE TESTS.
REPORT ACTUAL RESULTS.