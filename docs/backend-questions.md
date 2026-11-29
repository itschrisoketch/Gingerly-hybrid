# Backend questions & blockers

Findings from integrating the frontend against `https://api.gingerly.africa`
(gingerly-api v1.0.0), 9 Sep 2026. Everything below was reproduced live.

---

## 1. BLOCKER — JWTs are minted with a non-string `sub`, and every authenticated endpoint rejects them

`POST /auth/forgot-password` returns a token whose payload is:

```json
{ "type": "access", "sub": { "_id": 3 }, "exp": 1788957394, "iat": 1788957094 }
```

Presenting that token to any protected endpoint fails:

```
GET  /api/v1/auth/my-account              -> 422 {"msg": "Subject must be a string"}
GET  /api/v1/customers/my-account         -> 422 {"msg": "Subject must be a string"}
POST /api/v1/auth/forgot-password/verify  -> 422 {"msg": "Subject must be a string"}
```

That last one is the token's own intended next step, so **the password-reset
flow cannot currently complete.**

`sub` must be a string — flask-jwt-extended 4.x enforces this. The fix is
`identity=str(user.id)` at token creation, with the lookup casting back.

**The question that matters:** does `POST /auth/login` mint tokens through the
same factory? If it does, every authenticated request will 422 immediately
after a successful login, and no frontend change can work around it. We could
not verify this ourselves — see blocker 2. Please either confirm login tokens
carry a string `sub`, or fix both paths together.

## 2. BLOCKER — no way to activate a test account, so the authenticated surface is unverified

New accounts are created inactive:

```
POST /api/v1/customers/register  -> 201 {"msg": "account created successfully", "success": true}
POST /api/v1/auth/login          -> 404 {"msg": "user account is inactive", "success": false}
```

Activation needs an OTP delivered by SMS/email. We cannot receive one, so the
following are all coded against the documented shapes but **never observed**:

- the success body of `POST /auth/login` (token nesting, `login_type`)
- `GET /customers/my-account` and `GET /merchants/my-account` (is the profile
  at the top level, or nested under `customer` / `merchant` / `account`?)

The client tolerates several shapes rather than guessing one, but that is a
stopgap. **Please provide either a seeded activated test account, or a dev-mode
OTP bypass / fixed code.**

Note: `POST /auth/resend-verification-otp` replies
`"Request successful. Check your email."` — but the spec says "SMS and email",
and the endpoint keys on `msisdn`. Which channel actually delivers?

**Update 2026-10-08 — SMS OTPs now arrive (4 digits), but submitting a correct
one returns a 500.** Account `chrisoketchcon@gmail.com` received a code by SMS;
`POST /auth/verify-account` with it returned
`500 {"msg": "Something went wrong. Please try again later."}`, and the account
is still inactive afterwards (`/auth/login` -> `"user account is inactive"`).
A wrong code returns a clean `400 "Invalid OTP"`, and an unknown msisdn
`400 "User not registered"`, so the crash is on the success path. An empty
body `{}` also 500s instead of 400ing. **Please check the server logs for the
exception at the time of the attempt** — the generic message hides it.

**Update 2026-10-20 — OTP sending now fails with "OTP setup is not configured,
please contact support".** This text is the backend's own (it is nowhere in the
frontend; the UI only relays `msg`). SMS codes were arriving earlier this month,
so the OTP/SMS provider configuration on the server appears to have been lost or
changed — e.g. missing env vars (API key, sender ID) after a redeploy. Checking
endpoints still respond normally: a wrong code gets `400 "Invalid OTP"` on
`/auth/verify-account` and `400 "Wrong OTP submitted"` on
`/auth/account-activation`. **Please restore the OTP provider config, then
confirm whether the earlier verify-account 500 is still reproducible.**

## 3. Security — a full access token is issued pre-OTP on `/auth/forgot-password`

That endpoint is unauthenticated and needs only a phone number, yet it returns
a `type: "access"` token (5-minute lifetime) for that user. Today it is inert
only because of the `sub` bug in blocker 1 — which means **fixing that bug
without changing this would turn knowing someone's phone number into account
takeover.**

The reset flow should issue a short-lived, single-purpose token (a distinct
claim, or a scope that only `/forgot-password/verify` accepts), never a general
access token, and ideally only after the OTP is confirmed.

## 4. Security — CORS reflects any origin

```
Origin: https://evil.example.com  ->  Access-Control-Allow-Origin: https://evil.example.com
```

`Access-Control-Allow-Credentials` is absent and we send tokens in the
`Authorization` header, so this is not directly exploitable — but it should be
narrowed to the real origins (`https://gingerly.africa`, `https://www.gingerly.africa`,
and the Vercel preview domains).

## 5. Certificate renewal

The Let's Encrypt cert was issued 9 Sep 2026 and expires **8 Dec 2026**.
Please confirm the certbot renewal timer is enabled — if it was issued by hand,
the API goes dark that day.

---

## Inconsistencies worth tidying (not blocking)

| Thing | Current state | Suggestion |
|---|---|---|
| Update route param style | `PATCH /customers/update?id=` (query) vs `PATCH /merchants/update/{merchant_id}` (path) | Pick one |
| Name fields | `merchants/register` takes `full_name`; `merchants/update` takes `first_name`/`last_name` | Pick one |
| Trailing slashes | `/auth/login/` 404s, `/auth/login` works | Enable strict-slashes redirects, or document it |
| Address fields | `merchants/register` asks for `routing_number`, `state`, `zip_code` | US-shaped for a Kenyan product — intentional? |
| Login failure status | Bad credentials return `404` | `401` is the conventional code |
| Malformed body | `POST /customers/register` with a login payload returns `500` | Should be `400` with field errors |
| OTP length | Every `otp` field in the spec is a bare string with example `"123456"`; the codes actually delivered by SMS are 4 digits. The frontend now expects 4 (`OTP_LENGTH`) | Confirm 4 is fixed for every flow, and state it in the spec (`minLength`/`maxLength` or `pattern`) |

## Endpoints not yet wired up (22 of 44)

`accounts/*` (10), `bank-accounts/*` (5), `admin/*` (7). The first two look
like the payments substrate — worth a walkthrough before we build against them.

## Test data we created

One inactive customer on your dev database, from probing registration:
`qa.probe.claude@example.com` / msisdn `254700000001`. Delete it whenever
convenient — we have no endpoint to remove it ourselves.

---

## UPDATE 31 Oct 2026 — OTP verified working; activation step throws 500 (HARD BLOCKER)

The JWT `sub` bug (blocker 1) is **fixed** — `sub` is now a string, and
authenticated endpoints return 200 instead of 422.

Signup is now blocked at exactly one place, isolated by controlled test:

| Code submitted to `POST /auth/verify-account` | Result |
|---|---|
| Correct code (`217`, `4766` — delivered by email) | **500 "Account setup is not configured. Please contact support."** |
| Wrong code (`123456`, `999888`) | 400 "Invalid OTP. Enter a valid OTP and try again" |

A wrong code is rejected at OTP comparison (400). A **correct** code passes
comparison and then crashes (500) on the account-setup step that follows. The
account therefore never activates — `login` keeps returning
`"user account is inactive"`.

**Confirmed working:** registration, email OTP delivery (landed in spam),
OTP validation. **Broken:** the activation/provisioning step after a valid OTP.

Likely cause: a missing linked `account` record — profiles return
`"account": null`. The verify handler probably dereferences it.

Repro account: `iamchristoday@gmail.com` / msisdn `254711470099`
(valid codes seen: `217`, `4766`). Please pull the server traceback for the
500 on this request.

Full chain: register ✅ → deliver code ✅ → validate code ✅ → activate ❌ 500 → login blocked.

NOTE: delivered codes were 3–4 digits (`217`, `4766`); the frontend currently
requires exactly 6 (lib/validations/auth.schema.ts). Confirm the real code
length so the UI can be aligned.

Test accounts left on dev DB for cleanup: qa.probe.claude@example.com,
qa.fresh.1793470022@example.com, iamchristoday@gmail.com.

## Tenant portal review (26 Nov 2026) — what the new tenant UI needs from the API

The tenant screens were reworked from review feedback. Everything below is
built in the UI on sample data and **says so on screen** ("not sent yet",
"not active yet"). Each needs a backend owner before it can go live.

| Feature | Where in the UI | What the API needs |
|---|---|---|
| **Sign in with Google / Apple** | `/login`, `/signup` (buttons exist, show "not available yet") | OAuth start + callback endpoints that return our usual `{ access: { token, refresh_token } }`, and a rule for linking to an existing account by email. **Coordinate with Markos** — already discussed with him. |
| Password reset | `/forgot-password` (new, wired to live endpoints) | Nothing new, but confirm the field name of the token returned by `/auth/forgot-password` and `/forgot-password/verify` — the spec says "returns short-lived token" without naming it. The UI reads `token`, `access.token` or `data.token`. See also item 3 above. |
| Contract currency | All tenant amounts | A `currency` (ISO 4217) on the tenancy/contract. The UI formats every tenant amount in it; today it is sample `KES`. |
| Service charge | Dashboard, My Home, Payments, Calendar | `service_charge: { amount, frequency: monthly \| quarterly \| annually, starts_on }` on the contract, so the amount due can include it in the right months. |
| **Utility billing** | Dashboard, My Home, Payments (new Utilities tab), Calendar | Utilities on the contract (`name`, `billing: metered \| fixed`, `frequency`, `starts_on`, and `unit` + `rate` or a fixed `amount`), plus meter readings per unit per period (`read_on`, `previous`, `current`, `amount`) so a bill can be added to the next rent. Sample: water, metered monthly at Ksh 130/m³. |
| Has a lease | Dashboard lease tracker + pop-up, My Home lease tracker | A `has_lease` flag (most units have none) plus start/end dates when it does. |
| Request progress | My Home, Maintenance | Statuses for **Open → Acknowledged → Expert notified → Expert sent → Resolved**. The current model has `open / scheduled / in_progress / resolved`; "Acknowledged" needs an `acknowledged_at`. |
| Technician feedback | Maintenance → "Rate your technician" | `POST` feedback on a resolved job: rating (5-point, about the work) + optional comment. |
| Auto-pay | Payments → Payment Methods | Enrol/cancel automatic collection (M-Pesa Ratiba standing order or card mandate) against a stored method and a collection day. |
| Moving Out Notice | Payments → Moving Out | `POST` notice: move-out date (≥ notice period, 30 days in the UI), reason, forwarding contact. |
| Request for Deposit | Payments → Moving Out (unlocks after notice) | `POST` refund request: M-Pesa number or bank + account. |
| Receipts | Payment history hover → Documents | A receipts/documents store so "Download from Documents" has something to download. |
