# API_DOCUMENTATION.md

GymOS REST API documentation. Base path: `/api/v1/`.

All JSON bodies are `application/json`. Successful responses are JSON unless noted otherwise.

## 1. Authentication

The API uses JWT access/refresh tokens (`djangorestframework-simplejwt`). After Google login, the frontend sends:

```
Authorization: Bearer <ACCESS_TOKEN>
```

### POST /api/v1/auth/google/

Google OAuth login/signup. Verifies a Google ID token server-side and returns JWT tokens.

**Request**

| Field | Type | Required | Description |
|---|---|---|---|
| `id_token` | string | yes | Google ID token (credential) from Google Identity Services |

**Request example**

```json
{ "id_token": "eyJhbG...Google.ID.Token" }
```

**Success response (200)**

```json
{
  "access": "<JWT access token>",
  "refresh": "<JWT refresh token>",
  "user": {
    "id": 42,
    "email": "user@gmail.com",
    "role": "member",
    "member_id": null,
    "trainer_id": null,
    "full_name": "Google User",
    "email_verified": true,
    "picture_url": "https://..."
  },
  "role": "member"
}
```

**Error responses**

- 400 `{"detail": "Invalid Google ID token."}` — token signature/verification failed
- 400 `{"detail": "Invalid token issuer."}` — wrong issuer
- 400 `{"detail": "Google email is not verified."}` — `email_verified` false
- 400 `{"detail": "Google token missing user identifier."}` — no `sub`
- 400 `{"detail": "id_token is required."}` — missing field

### POST /api/v1/auth/login/

Email/password login (Django authenticate). Returns JWT tokens and role.

**Request**: `{ "email": "...", "password": "...", "role": "member" }` (role optional hint)

**Success (200)**: `{ "access", "refresh", "user", "role" }` — same shape as Google login.

**Error**: 401 `{"detail": "Invalid credentials."}`

### POST /api/v1/auth/register/

Member self-registration. Creates a Django user and (optionally) a `members` record.

**Request**

| Field | Type | Required |
|---|---|---|
| `full_name` | string | yes |
| `email_id` | string | yes |
| `phone_no` | string | yes |
| `gender` | string | yes |
| `join_date` | string (date) | yes |
| `password` | string | yes |

**Success (201)**: `{ "member_id", "full_name", "email_id", "role": "member" }`

**Error**: 400 validation, 409 if email already exists.

### GET /api/v1/auth/me/

Authenticated user profile.

**Auth required**: yes (JWT)

**Success (200)**: `{ "id", "email", "role", "member_id", "trainer_id", "full_name", "email_verified", "picture_url" }`

**Error**: 401 if unauthenticated.

### PATCH /api/v1/auth/profile/

Update own profile fields (`phone_no`, `email_id`, `member_status`, `trainer_status`, `full_name`).

**Auth required**: yes

### POST /api/v1/auth/token/refresh/

Refresh an expired access token. Rotates and blacklists the old refresh token.

**Request**: `{ "refresh": "<refresh token>" }`

**Success (200)**: `{ "access": "<new access token>", "refresh": "<new refresh token>" }` (when rotation on)

**Error**: 401 if refresh token invalid/blacklisted/expired.

### POST /api/v1/auth/token/verify/

Verify an application JWT.

**Request**: `{ "token": "<access token>" }`

**Success (200)**: `{}` (empty body)

**Error**: 401 if invalid/expired.

### POST /api/v1/auth/logout/

Blacklist (invalidate) the refresh token.

**Request**: `{ "refresh": "<refresh token>" }`

**Success (200)**: `{}`

**Error**: 401 if invalid.

## 2. Health

### GET /api/v1/health/

Application availability. No auth.

**Success (200)**: `{ "status": "ok", "service": "gym-management-api", "version": "1.0.0" }`

### GET /api/v1/health/database/

Database connectivity status. No auth. Never exposes credentials.

**Success (200)**: `{ "database": "connected", "engine": "django.db.backends.mysql" }`

**Unavailable (503)**: `{ "database": "unavailable", "error": "Unable to connect to the configured MySQL database." }`

## 3. Core schema resources

All resource endpoints support `GET` (list) with pagination (`?page=`, `?page_size=`), `SearchFilter` (`?search=`) and `OrderingFilter` (`?ordering=`). Write endpoints require the appropriate role.

| Resource | Base endpoint | Read-only? |
|---|---|---|
| members | `/members/` | no |
| trainers | `/trainers/` | no |
| trainer specializations | `/trainer-specializations/` | no |
| membership plans | `/membership-plans/` | no |
| plan features | `/plan-features/` | no |
| equipment | `/equipment/` | no |
| member memberships | `/member-memberships/` | no |
| workout plans | `/workout-plans/` | no |
| workout plan exercises | `/workout-plan-exercises/` | no |
| diet plans | `/dietplans/` | no |
| diet plan meals | `/dietplan-meals/` | no |
| member diets | `/members-diets/` | no |
| member workouts | `/member-workouts/` | no |
| trainer schedules | `/trainer-schedules/` | no |
| events | `/events/` | no |
| payments | `/payments/` | no |
| attendance | `/attendance/` | no |
| activities | `/activities/` | no |
| member logs | `/member-logs/` | yes (staff only) |
| google auth accounts | `/google-auth-accounts/` | yes (staff only) |

Field names match the MySQL schema columns exactly (e.g. `member_id`, `trainer_id`, `plan_id`, `mem_sub_id`, `wplan_id`, `dplan_id`, `exercise_id`, `meal_id`, `att_id`, `payment_id`).

### Custom actions

- `PATCH /equipment/{id}/status/` — update equipment status/condition/service_date
- `PATCH /member-memberships/{id}/status/` — update membership status/paid_flag
- `GET /workout-plans/{id}/exercises/` — exercises for a workout plan
- `GET /dietplans/{id}/meals/` — meals for a diet plan
- `PATCH /members-diets/{id}/complete/` — update member diet assignment status
- `PATCH /member-workouts/{id}/complete/` — update member workout assignment status
- `PATCH /trainer-schedules/{id}/complete/` — update trainer schedule status
- `PATCH /events/{id}/fee/` — update event fee
- `POST /attendance/check-in/` — check in a member (body: `{ "member_id" }`)
- `PATCH /attendance/{id}/check-out/` — check out (body: `{ "out_time" }`)
- `GET /attendance/today/` — today's attendance
- `PATCH /activities/{id}/complete/` — mark activity completed

Member-scoped relationship endpoints (return only the authenticated member's records):

- `GET /members/{id}/memberships/`
- `GET /members/{id}/payments/`
- `GET /members/{id}/attendance/`
- `GET /members/{id}/workouts/`
- `GET /members/{id}/diets/`
- `GET /members/{id}/activities/`
- `GET /members/{id}/qr-pass/`
- `GET /member-memberships/{id}/payments/`
- `GET /trainers/{id}/schedule/`
- `GET /trainers/{id}/workout-plans/`
- `GET /trainers/{id}/diet-plans/`
- `GET /trainers/{id}/activities/`

## 4. Request / response field reference (sample)

**members** — `member_id` (PK, int), `full_name`, `phone_no`, `email_id` (unique), `join_date` (date), `member_status`, `gender` (`male`/`female`/`other`)

**trainers** — `trainer_id` (PK), `trainer_name`, `phone_no`, `email_id` (unique), `trainer_status`, `hire_date` (date)

**member_membership** — `mem_sub_id` (PK), `member_id`, `plan_id`, `start_date`, `end_date`, `paid_flag` (bool), `mem_sub_status`

**payment** — `payment_id` (PK), `mem_sub_id`, `amount` (decimal), `pay_mode`, `pay_date` (datetime), `status`. Member resolved transitively via `mem_sub_id → member_membership.member_id` (3NF).

**attendance** — `att_id` (PK), `mem_sub_id`, `visit_date`, `in_time`, `out_time`, `status`. Member resolved transitively via `mem_sub_id`.

## 5. Permissions & authorization

- All resource endpoints default to `IsAuthenticated`.
- Staff (`staff` role): full CRUD on all resources.
- Trainers: manage their own workout plans, schedules, events, diet plans; assigned member workouts/diets.
- Nutritionists: manage diet plans and member diet assignments.
- Members: only their own memberships, payments, attendance, workouts, diets, activities, QR pass.
- `member_log` is staff-only and read-only (audit log).
- IDOR protection: querysets are filtered by the authenticated user's `member_id`/`trainer_id`; ownership is validated before write/delete.

## 6. Error responses

| Status | Meaning |
|---|---|
| 400 | Validation error / bad request (detail in body) |
| 401 | Unauthorized — missing or invalid JWT |
| 403 | Forbidden — insufficient role or not the record owner |
| 404 | Not found |
| 409 | Conflict (e.g. duplicate email on register) |
| 429 | Too many requests (auth throttling) |
| 503 | Database unavailable (health endpoint only) |

Error body shape: `{ "detail": "<message>" }` or `{ "<field>": ["<message>"] }` for validation.

## 7. JWT usage

1. Obtain tokens via `POST /api/v1/auth/google/` (or `/auth/login/`).
2. Store `access` in memory; send `Authorization: Bearer <access>` on protected requests.
3. When access expires (401), call `POST /api/v1/auth/token/refresh/` with the `refresh` token to get a new access token (refresh tokens are rotated and the previous one blacklisted).
4. Call `POST /api/v1/auth/logout/` with the `refresh` token to invalidate it.
5. Tokens are signed with `DJANGO_SECRET_KEY` using HS256. Lifetimes are configured via `JWT_ACCESS_TOKEN_LIFETIME_MINUTES` and `JWT_REFRESH_TOKEN_LIFETIME_DAYS`.

## 8. Throttling

Authentication endpoints are rate-limited:
- Anonymous: 20/min
- Authenticated user: 100/min

Excess requests return 429.
