# API Gap Report

**Project:** GymOS / Apex Athletic — Club Management Platform  
**Comparison:** Database schema (3NF source of truth) → Frontend functionality → Required API endpoints  
**Status:** Proposed (documentation only; no backend built)

---

## 1. Existing vs Required Endpoints — Summary

The frontend already contains an API service file (`src/services/api.js`) with generic CRUD for 18 resources, but it is **not versioned**, has **no authentication**, **no PATCH support**, **no query-parameter support**, and is **missing several endpoints** used by the frontend.

| Category | Existing in api.js | Required (per spec) | Gap |
|----------|-------------------|---------------------|-----|
| Base URL | `/api` | `/api/v1` | Versioning missing |
| Auth (login/logout/refresh/register/profile) | 0 | 6 | Fully missing |
| Standard CRUD resources | 18 | 19 (+event_registrations) | 1 missing table |
| Custom relationship endpoints | 0 | ~25 | Fully missing |
| Custom business/dashboard endpoints | 0 | ~20 | Fully missing |
| PATCH (partial update) | No (PUT only) | Yes | Missing |
| Query params (search/ordering/pagination/fk-filters) | No | Yes | Missing |
| Read-only audit (member_log write blocked) | No (full CRUD exposed) | Read-only only | Over-exposed |

---

## 2. Missing Endpoints

### 2.1 Authentication (completely missing)

| Endpoint | Method | Justification |
|----------|--------|---------------|
| `/api/v1/auth/login/` | POST | Frontend LandingPage has sign-in form with email/password + role selection (member/staff/trainer/nutritionist) |
| `/api/v1/auth/logout/` | POST | All portals have Logout buttons |
| `/api/v1/auth/token/refresh/` | POST | JWT refresh needed to persist sessions |
| `/api/v1/auth/register/` | POST | Member self-registration implied by "Find Your Plan → Lock Plan & Sign In" flow |
| `/api/v1/auth/profile/` | GET/PATCH | Member Portal shows current member profile; header shows avatar + name |

### 2.2 Missing table resource

| Table | Endpoint | Justification |
|-------|----------|---------------|
| `event_registrations` | `/api/v1/event-registrations/` | Frontend `MemberActivities` component uses `event_registrations` mock data (reg_id, event_id, member_id, reg_date, status) with Join/Registered toggle. **This table is NOT in the supplied database schema.** Either add it to the schema or implement registration via a custom action on `events`. |

### 2.3 Missing custom relationship endpoints

| Endpoint | Method | Justification |
|----------|--------|---------------|
| `/api/v1/members/{id}/memberships/` | GET | Member Portal "My Membership & Zone Access" |
| `/api/v1/members/{id}/payments/` | GET | Member Portal "Invoice History" |
| `/api/v1/members/{id}/attendance/` | GET | Member Portal "My Attendance" |
| `/api/v1/members/{id}/workouts/` | GET | Member Portal workout switcher |
| `/api/v1/members/{id}/diets/` | GET | Member Portal diet switcher |
| `/api/v1/members/{id}/qr-pass/` | GET | Member Portal QR Gate Pass |
| `/api/v1/trainers/{id}/schedule/` | GET | Trainer portal schedule view |
| `/api/v1/trainers/{id}/workout-plans/` | GET | Trainer programming view |
| `/api/v1/trainers/{id}/diet-plans/` | GET | Nutritionist diet plan list |
| `/api/v1/trainers/{id}/activities/` | GET | Nutritionist consultations by trainer |
| `/api/v1/workout-plans/{id}/exercises/` | GET | Member workout session checklist |
| `/api/v1/dietplans/{id}/meals/` | GET | Member meal recipes |
| `/api/v1/membership-plans/{id}/features/` | GET | Landing plan tier features |
| `/api/v1/member-memberships/{id}/payments/` | GET | Staff payments lookup by membership |

### 2.4 Missing custom business endpoints

| Endpoint | Method | Justification |
|----------|--------|---------------|
| `/api/v1/attendance/check-in/` | POST | Member Portal "Quick Check-In" and Staff "Scan Member QR" |
| `/api/v1/attendance/{id}/check-out/` | PATCH | Check-out (out_time) for attendance |
| `/api/v1/attendance/today/` | GET | Dashboard "Today's Check-Ins" KPI |
| `/api/v1/member-workouts/{id}/complete/` | PATCH | Member Portal "Mark Session Complete" |
| `/api/v1/members-diets/{id}/complete/` | PATCH | Member Portal "Meal Logged" |
| `/api/v1/trainer-schedules/{id}/complete/` | PATCH | Trainer "Today's Coaching Queue" Completed/Active toggle |
| `/api/v1/activities/{id}/complete/` | PATCH | Nutritionist "Complete Check-In" |
| `/api/v1/events/{id}/register/` | POST/DELETE | Member Portal "Join Event" / "Registered" toggle |
| `/api/v1/events/{id}/fee/` | PATCH | Maps to stored procedure `eventfeeupdation` |
| `/api/v1/dashboard/stats/` | GET | Staff Dashboard KPI cards |
| `/api/v1/dashboard/weekly-chart/` | GET | Staff Dashboard WeeklyChart |
| `/api/v1/dashboard/plan-distribution/` | GET | Staff Dashboard PlanDistribution |
| `/api/v1/dashboard/peak-traffic/` | GET | Staff Dashboard PeakTrafficTrainers |
| `/api/v1/trainer/dashboard/stats/` | GET | Trainer Portal KPI row |
| `/api/v1/trainer/athletes/` | GET | Trainer Portal Athlete Roster |
| `/api/v1/nutritionist/dashboard/stats/` | GET | Nutritionist Portal KPI row |
| `/api/v1/nutritionist/compliance/` | GET | Nutritionist Portal Client Compliance |
| `/api/v1/member-logs/` | GET (read-only) | Staff Member Log table |

### 2.5 Missing CRUD operations

| Resource | Missing Operation | Detail |
|----------|-------------------|--------|
| All 18 CRUD resources | PATCH | api.js only implements PUT (full update). Frontend Edit modal sends partial field sets; PATCH is required for partial updates. |
| `member_log` | POST/PUT/PATCH/DELETE | Should NOT be exposed for write (trigger-populated audit log). api.js currently exposes full CRUD — over-exposure. |
| `event_registrations` | All (GET/POST/DELETE) | Not present in api.js at all. |

---

## 3. Frontend Features Without API Coverage

| Feature | Component | Missing API |
|---------|-----------|-------------|
| Authentication / sign-in | `LandingPage` form | `/api/v1/auth/login/`, `/api/v1/auth/token/refresh/` |
| Logout | All portals | `/api/v1/auth/logout/` |
| Member registration | "Lock Plan & Sign In" flow | `/api/v1/auth/register/` |
| Current user profile | All portal headers | `/api/v1/auth/profile/` |
| Quick check-in | Member Portal button | `/api/v1/attendance/check-in/` |
| Scan member QR gate check-in | `scanMemberOpen` modal | `/api/v1/attendance/check-in/` |
| QR gate pass | `qrGateOpen` modal | `/api/v1/members/{id}/qr-pass/` |
| Mark workout complete | `MemberWorkoutDietSwitcher` | `/api/v1/member-workouts/{id}/complete/` |
| Mark diet complete | `MemberWorkoutDietSwitcher` | `/api/v1/members-diets/{id}/complete/` |
| Join / unregister event | `MemberActivities` toggle | `/api/v1/events/{id}/register/` |
| Dashboard KPIs | Staff dashboard | `/api/v1/dashboard/stats/` |
| Weekly chart | `WeeklyChart` | `/api/v1/dashboard/weekly-chart/` |
| Plan distribution | `PlanDistribution` | `/api/v1/dashboard/plan-distribution/` |
| Peak traffic | `PeakTrafficTrainers` | `/api/v1/dashboard/peak-traffic/` |
| Athlete roster | `AthleteRoster` | `/api/v1/trainer/athletes/` |
| Assign routine | `AthleteRoster` select | `/api/v1/member-workouts/` (POST) |
| Assign diet | `ClientComplianceList` select | `/api/v1/members-diets/` (POST) |
| Create workout plan | `createPlanOpen` modal | `/api/v1/workout-plans/` (POST) |
| Today's coaching queue toggle | `TrainerBody` badge | `/api/v1/trainer-schedules/{id}/complete/` |
| Member Log audit | Staff table | `/api/v1/member-logs/` (GET read-only) |
| Invoice history | Member Portal | `/api/v1/members/{id}/payments/` |

---

## 4. Inconsistencies in Existing `api.js`

| Issue | Current | Required | Impact |
|-------|---------|----------|--------|
| Versioning | `/api` | `/api/v1` | Breaks DRF versioning convention; future incompatible |
| Resource naming | `Payment`, `Attendance` (capitalized) | `payments`, `attendance` (kebab/lowercase) | Inconsistent URL casing |
| Auth headers | None | `Authorization: Bearer <access>` | All calls would fail against protected backend |
| PATCH | Not implemented (PUT only) | PUT + PATCH | Partial updates (Edit modal) not supported |
| Query params | None | search, ordering, page, page_size, fk filters | Frontend does client-side search/filter only; no server pagination |
| Error handling | Silent fallback to `[]` / `null` | Proper status codes + error bodies | Failures masked; frontend shows empty state |
| `member_log` | Full CRUD exposed | GET only (audit) | Over-exposes internal audit table |
| `event_registrations` | Missing entirely | Required (or custom action on events) | Join-event feature has no backend |
| Token storage | None | Access/refresh token management | Sessions cannot persist |

---

## 5. Duplicate Endpoint Definitions

No duplicates found within `api.js`. However, there is **logical duplication risk** between:
- `GET /api/v1/membership-plans/` and `GET /api/v1/plans/` (frontend `TABLES` uses both `plans` and `membership_plan` keys for the same table) — must consolidate to one canonical resource: `membership-plans`.
- `GET /api/v1/payments/` (capitalized `Payment` key) vs lowercase — must consolidate to `payments`.
- `GET /api/v1/attendance/` (capitalized `Attendance` key) vs lowercase — must consolidate to `attendance`.

---

## 6. Schema → Frontend Mismatches

| Schema Table | Frontend Reference | Mismatch |
|--------------|-------------------|----------|
| `membership_plan` | `TABLES.plans` and `TABLES.membership_plan` | Two keys for same table; frontend mock uses `membership_plan` |
| `payment` | `TABLES.payments`, mock `Payment` | Capitalization mismatch; schema table is `payment` |
| `attendance` | `TABLES.attendance`, mock `Attendance` | Capitalization mismatch; schema table is `attendance` |
| `event_registrations` | `TABLES.event_registrations`, mock data | **Not in schema** — missing table |
| `workout_plans.level` | Schema `level` VARCHAR(30); mock uses `Level` (capital L) | Case mismatch in mock data vs schema column |
| `members.gender` | Schema ENUM('male','female','other'); original DDL used `SET` | Frontend mock only has male/female; API should support enum validation |
| `member_log.action` | Mock column `action`; schema column `action_type` | Column name mismatch — API should use `action_type` |
| `member_log.action_time` | Mock column `action_time`; schema column `logged_at` | Column name mismatch — API should use `logged_at` |

---

## 7. Suggested Corrections

1. **Add `/api/v1/` versioning** to all endpoints in `api.js` and update `VITE_API_BASE_URL` accordingly.
2. **Add authentication service** (login, logout, refresh, register, profile) with JWT token storage and `Authorization: Bearer` header injection.
3. **Add PATCH method** to `makeResource` for partial updates.
4. **Add query-parameter support** (search, ordering, page, page_size, foreign-key filters) to list calls.
5. **Add missing resources**: `event-registrations` (pending schema decision), all custom relationship and business endpoints.
6. **Restrict `member-logs`** to GET only (read-only audit).
7. **Normalize resource keys**: `payments`, `attendance`, `membership-plans` (lowercase, kebab-case); remove capitalized duplicates.
8. **Resolve `event_registrations`**: either add the table to the database schema (`reg_id`, `event_id` FK→events, `member_id` FK→members, `reg_date`, `status`) or implement join/unregister via custom actions on `/api/v1/events/{id}/register/`.
9. **Align mock column names with schema**: `Level` → `level`, `action` → `action_type`, `action_time` → `logged_at`, `feature_description` → `feature_text`, `w_ex_id` → `exercise_id` (mock uses `w_ex_id`, schema uses `exercise_id`).
10. **Add proper error handling** in `api.js` so failures surface as toasts/error banners instead of silent empty arrays.
11. **Document pagination contract** (DRF `count`, `next`, `previous`, `results`) so frontend can integrate server-side pagination instead of client-side filtering of full mock arrays.

---

## 8. Gap Severity Summary

| Severity | Count | Items |
|----------|-------|-------|
| Critical (blocks auth/core flows) | 6 | login, logout, refresh, profile, register, check-in |
| High (blocks major modules) | 12 | member/trainer/nutritionist dashboards, athlete roster, assign routine/diet, QR pass, event registration |
| Medium (data consistency) | 10 | PATCH, query params, event_registrations table, member_log read-only, naming normalization |
| Low (polish) | 5 | error handling, toast integration, column name alignment, mock/schema case alignment |

**Total gaps identified:** ~33
