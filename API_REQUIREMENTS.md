# API Requirements Specification

**Project:** GymOS / Apex Athletic — Club Management Platform  
**Frontend:** React + Vite (single-page application)  
**Backend Target:** Django REST Framework (DRF)  
**API Base:** `/api/v1/`  
**Auth:** JWT-based (access/refresh tokens)

---

## 1. Frontend Pages & Routes Analyzed

| Page/Route | Role | Purpose | DB Tables |
|------------|------|---------|-----------|
| Landing Page (`/`) | Public | Marketing, plan customizer, sign-in | `membership_plan`, `trainers`, `plan_features` (read-only) |
| Login Portal | All roles | Role-based authentication (member, staff, trainer, nutritionist) | `members`, `trainers` |
| Staff Dashboard | staff | KPIs, charts, recent check-ins/payments, trainer schedule, events | `members`, `payment`, `attendance`, `equipment`, `trainer_schedule`, `events` |
| Staff Module Tables | staff | CRUD for all tables: members, trainers, plans, equipment, memberships, payments, attendance, activities, workouts, diets, schedules, logs | All tables except `member_log` (read-only audit) |
| Member Portal | member | Welcome, progress rings, check-in, QR pass, membership, workout/diet switcher, meals, hydration, attendance, payments, events | `members`, `member_membership`, `membership_plan`, `member_workouts`, `workout_plans`, `workout_plan_exercises`, `members_diets`, `dietplans`, `dietplan_meals`, `attendance`, `payment`, `events` |
| Trainer Portal | trainer | Overview KPIs, athletes roster, workout programming, floor/equipment, coaching schedule | `members`, `member_workouts`, `workout_plans`, `trainer_schedule`, `equipment`, `attendance` |
| Nutritionist Portal | nutritionist | Overview KPIs, client diet plans, meal library, macro compliance, consultations | `members_diets`, `dietplans`, `dietplan_meals`, `activities` |
| BMI Calculator Modal | All | BMI & macros calculator (client-side only) | None |

---

## 2. Authentication Requirements

The frontend currently uses mock authentication (demo credentials stored in `LandingPage.jsx`). No real auth API calls exist yet.

Required auth endpoints:

| Endpoint | Method | Purpose | Auth |
|----------|--------|---------|------|
| `/api/v1/auth/login/` | POST | User login (email + password), returns access + refresh tokens | None |
| `/api/v1/auth/logout/` | POST | Invalidate refresh token | Access token |
| `/api/v1/auth/token/refresh/` | POST | Refresh access token using refresh token | None (refresh token cookie/header) |
| `/api/v1/auth/register/` | POST | New member registration | None |
| `/api/v1/auth/profile/` | GET | Current user profile | Access token |
| `/api/v1/auth/profile/` | PATCH | Partial profile update | Access token |
| `/api/v1/auth/role/` | GET | Get user's role(s) | Access token |

Roles: `member`, `staff`, `trainer`, `nutritionist`. A user can have one role. The frontend maps `head-trainer` → `trainer`.

---

## 3. API Requirements by Page/Component

### A. Landing Page (Public)

| Component | User Action | DB Table | Endpoint | Method | Request Body | Expected Response | Auth |
|-----------|-------------|----------|----------|--------|--------------|-------------------|------|
| Membership Tiers | View plans | `membership_plan` | `/api/v1/membership-plans/` | GET | None | `{ results: [...], count: N }` | None |
| Plan Features | View features | `plan_features` | `/api/v1/plan-features/?plan_id={id}` | GET | `plan_id` query | `{ results: [...] }` | None |
| Training Floors | View floors | `equipment` (aggregate) | `/api/v1/equipment/?type=Cardio` etc. | GET | `type` query | `{ results: [...] }` | None |
| Login Form | Sign in | `members`, `trainers` | `/api/v1/auth/login/` | POST | `{ email, password, role }` | `{ access, refresh, user, role }` | None |
| Demo Credential Fill | Fill demo creds | — | None (local) | — | — | — | None |
| BMI Calculator | Calculate BMI/macros | — | None (client-side calc) | — | — | — | None |

### B. Staff Dashboard

| Component | User Action | DB Table | Endpoint | Method | Request Body | Expected Response | Auth |
|-----------|-------------|----------|----------|--------|--------------|-------------------|------|
| KPI Cards (Active Members, Revenue, Check-ins, Equipment Health) | View stats | `members`, `payment`, `attendance`, `equipment` | `/api/v1/dashboard/stats/` | GET | `period` query | `{ active_members, monthly_revenue, todays_checkins, equipment_health_pct }` | Staff |
| Weekly Chart | View chart | `payment`, `attendance` | `/api/v1/dashboard/weekly-chart/` | GET | `start_date`, `end_date` | `{ days: [{ day, checkins, revenue }] }` | Staff |
| Plan Distribution | View distribution | `member_membership`, `membership_plan` | `/api/v1/dashboard/plan-distribution/` | GET | None | `{ plans: [{ plan_id, plan_name, count, pct }] }` | Staff |
| Equipment Health | View health | `equipment` | `/api/v1/equipment/` | GET | `status` query | `{ results: [...] }` | Staff |
| Peak Traffic & Trainer Utilization | View chart | `attendance`, `trainers`, `trainer_specializations` | `/api/v1/dashboard/peak-traffic/` | GET | `date` | `{ hourly_checkins: [...], trainers: [...] }` | Staff |
| Trainer Schedule & Events | View list | `trainer_schedule`, `events` | `/api/v1/trainer-schedules/`, `/api/v1/events/` | GET | None | `{ results: [...] }` | Staff |
| Recent Check-ins & Payments | View list | `attendance`, `payment`, `members`, `member_membership` | `/api/v1/attendance/?recent=true`, `/api/v1/payments/?recent=true` | GET | `recent`, `limit` | `{ results: [...] }` | Staff |
| Add Member button | Open add modal | `members` | `/api/v1/members/` | POST | `{ full_name, phone_no, email_id, join_date, member_status, gender }` | `{ member_id, ... }` | Staff |
| Record Payment button | Record payment | `payment`, `member_membership` | `/api/v1/payments/` | POST | `{ mem_sub_id, amount, pay_mode, pay_date, status }` | `{ payment_id, ... }` | Staff |
| Scan Member QR | Check-in member | `attendance`, `member_membership`, `members` | `/api/v1/attendance/check-in/` | POST | `{ member_id }` | `{ att_id, mem_sub_id, visit_date, in_time, status }` | Staff |

### C. Staff Module Table Views (CRUD)

Each module in the staff sidebar navigates to a table view supporting:
- Search (client-side currently, should be server-side)
- Filter by status column
- Export CSV
- Add new record (modal)
- Edit existing record (modal)
- (Delete is NOT present in the frontend UI, but should be available per REST conventions)

Modules map to tables:

| Module ID | DB Table | Endpoint | Operations |
|-----------|----------|----------|------------|
| `members` | `members` | `/api/v1/members/` | GET, GET/{id}, POST, PUT, PATCH, DELETE |
| `trainers` | `trainers` | `/api/v1/trainers/` | GET, GET/{id}, POST, PUT, PATCH, DELETE |
| `plans` / `membership_plan` | `membership_plan` | `/api/v1/membership-plans/` | GET, GET/{id}, POST, PUT, PATCH, DELETE |
| `equipment` | `equipment` | `/api/v1/equipment/` | GET, GET/{id}, POST, PUT, PATCH, DELETE |
| `member_membership` | `member_membership` | `/api/v1/member-memberships/` | GET, GET/{id}, POST, PUT, PATCH, DELETE |
| `workout_plans` | `workout_plans` | `/api/v1/workout-plans/` | GET, GET/{id}, POST, PUT, PATCH, DELETE |
| `dietplans` | `dietplans` | `/api/v1/dietplans/` | GET, GET/{id}, POST, PUT, PATCH, DELETE |
| `attendance` | `attendance` | `/api/v1/attendance/` | GET, GET/{id}, POST, PUT, PATCH, DELETE |
| `events` | `events` | `/api/v1/events/` | GET, GET/{id}, POST, PUT, PATCH, DELETE |
| `activities` | `activities` | `/api/v1/activities/` | GET, GET/{id}, POST, PUT, PATCH, DELETE |
| `payments` | `payment` | `/api/v1/payments/` | GET, GET/{id}, POST, PUT, PATCH, DELETE |
| `trainer_schedule` | `trainer_schedule` | `/api/v1/trainer-schedules/` | GET, GET/{id}, POST, PUT, PATCH, DELETE |
| `plan_features` | `plan_features` | `/api/v1/plan-features/` | GET, GET/{id}, POST, PUT, PATCH, DELETE |
| `trainer_specializations` | `trainer_specializations` | `/api/v1/trainer-specializations/` | GET, GET/{id}, POST, PUT, PATCH, DELETE |
| `member_workouts` | `member_workouts` | `/api/v1/member-workouts/` | GET, GET/{id}, POST, PUT, PATCH, DELETE |
| `members_diets` | `members_diets` | `/api/v1/members-diets/` | GET, GET/{id}, POST, PUT, PATCH, DELETE |
| `dietplan_meals` | `dietplan_meals` | `/api/v1/dietplan-meals/` | GET, GET/{id}, POST, PUT, PATCH, DELETE |
| `workout_plan_exercises` | `workout_plan_exercises` | `/api/v1/workout-plan-exercises/` | GET, GET/{id}, POST, PUT, PATCH, DELETE |
| `member_log` | `member_log` | `/api/v1/member-logs/` | GET, GET/{id} only (read-only audit log) |

For each table view, required query parameters:
- `search` — full-text search across displayed columns
- `ordering` — sort field (e.g. `?ordering=-join_date`)
- `page` / `page_size` — pagination (DRF default)
- `status` — filter by status column when present
- Foreign-key filters (e.g. `?trainer_id=1`, `?member_id=1`, `?plan_id=1`, `?dplan_id=1`, `?wplan_id=1`, `?mem_sub_id=1`)

### D. Member Portal

| Component | User Action | DB Table | Endpoint | Method | Request Body | Expected Response | Auth |
|-----------|-------------|----------|----------|--------|--------------|-------------------|------|
| Welcome header | View profile | `members` | `/api/v1/auth/profile/` | GET | None | `{ member_id, full_name, phone_no, email_id, ... }` | Member |
| Member ID / QR Pass | View QR pass | `members`, `member_membership` | `/api/v1/members/{id}/qr-pass/` | GET | None | `{ member_id, full_name, membership, qr_data }` | Member |
| Quick Check-In | Check in | `attendance`, `member_membership` | `/api/v1/attendance/check-in/` | POST | `{ member_id }` | `{ att_id, mem_sub_id, visit_date, in_time, status }` | Member |
| Membership & Zone Access | View membership | `member_membership`, `membership_plan` | `/api/v1/member-memberships/?member_id={id}` | GET | `member_id` | `{ results: [{ mem_sub_id, plan_id, plan_name, start_date, end_date, status }] }` | Member |
| Workout & Diet Switcher | View assigned plans | `member_workouts`, `workout_plans`, `members_diets`, `dietplans` | `/api/v1/member-workouts/?member_id={id}`, `/api/v1/members-diets/?member_id={id}` | GET | `member_id` | `{ results: [...] }` | Member |
| Workout Session Checklist | View exercises | `workout_plan_exercises` | `/api/v1/workout-plan-exercises/?wplan_id={id}` | GET | `wplan_id` | `{ results: [{ w_ex_id, exercise_name, sets_reps }] }` | Member |
| Toggle workout/diet complete | Mark complete | `member_workouts`, `members_diets` | `/api/v1/member-workouts/{id}/complete/`, `/api/v1/members-diets/{id}/complete/` | PATCH | `{ status: 'completed' }` | `{ id, status }` | Member |
| Exercise checkbox | Toggle exercise | `workout_plan_exercises` | `/api/v1/workout-plan-exercises/{w_ex_id}/toggle/` | PATCH | `{ completed: bool }` | `{ w_ex_id, completed }` | Member |
| Member Meal Recipes | View recipes | `dietplan_meals`, `dietplans` | `/api/v1/dietplan-meals/?dplan_id={id}` | GET | `dplan_id` | `{ results: [{ meal_id, meal_type, food_item }] }` | Member |
| Hydration & Macro | Log water/meal | — | `/api/v1/member-logs/` | POST | `{ member_id, action_type: 'water'\|'meal' }` | `{ log_id, ... }` | Member |
| My Attendance | View attendance | `attendance`, `member_membership` | `/api/v1/attendance/?member_id={id}` | GET | `member_id` | `{ results: [...] }` | Member |
| Invoice History | View payments | `payment`, `member_membership` | `/api/v1/payments/?member_id={id}` | GET | `member_id` | `{ results: [...] }` | Member |
| Activities & Events | Join event | `events`, `event_registrations` | `/api/v1/events/`, `/api/v1/event-registrations/` | GET, POST | `{ event_id, member_id }` | `{ reg_id, event_id, member_id, reg_date, status }` | Member |
| Logout | Sign out | — | `/api/v1/auth/logout/` | POST | `{ refresh }` | `{ detail }` | Member |

> **Note:** `event_registrations` table is NOT in the provided database schema. The frontend uses `event_registrations` mock data with columns `reg_id, event_id, member_id, reg_date, status`. This is a gap — the schema does not define this table. The API spec should either document it as a required new table or note that event registration must be handled via a custom endpoint on `events`.

### E. Trainer Portal

| Component | User Action | DB Table | Endpoint | Method | Request Body | Expected Response | Auth |
|-----------|-------------|----------|----------|--------|--------------|-------------------|------|
| Trainer Overview | View KPIs | `members`, `attendance`, `member_workouts`, `equipment` | `/api/v1/trainer/dashboard/stats/?trainer_id={id}` | GET | `trainer_id` | `{ assigned_athletes, sessions_today, avg_adherence, equipment_readiness }` | Trainer |
| My Athletes | View roster | `members`, `member_workouts`, `workout_plans`, `attendance` | `/api/v1/trainer/athletes/?trainer_id={id}` | GET | `trainer_id` | `{ results: [{ member_id, full_name, wplan_id, plan_title, streak }] }` | Trainer |
| Assign Routine | Assign workout | `member_workouts` | `/api/v1/member-workouts/` | POST | `{ member_id, wplan_id, trainer_id, start_date, end_date, status }` | `{ mem_work_id, ... }` | Trainer |
| Workout Programming | View plans | `workout_plans`, `trainers` | `/api/v1/workout-plans/?trainer_id={id}` | GET | `trainer_id` | `{ results: [...] }` | Trainer |
| Create Workout Plan | Create plan | `workout_plans` | `/api/v1/workout-plans/` | POST | `{ trainer_id, title, goal, level, exercises: [...] }` | `{ wplan_id, ... }` | Trainer |
| View Routine Exercises | View exercises | `workout_plan_exercises` | `/api/v1/workout-plan-exercises/?wplan_id={id}` | GET | `wplan_id` | `{ results: [...] }` | Trainer |
| Floor & Equipment | View equipment | `equipment` | `/api/v1/equipment/` | GET | `status` query | `{ results: [...] }` | Trainer |
| Coaching Schedule | View schedule | `trainer_schedule`, `trainers` | `/api/v1/trainer-schedules/?trainer_id={id}` | GET | `trainer_id` | `{ results: [...] }` | Trainer |
| Today's Coaching Queue | Toggle completed | `trainer_schedule` | `/api/v1/trainer-schedules/{id}/complete/` | PATCH | `{ status: 'completed'\|'active' }` | `{ schedule_id, status }` | Trainer |
| Logout | Sign out | — | `/api/v1/auth/logout/` | POST | `{ refresh }` | `{ detail }` | Trainer |

### F. Nutritionist Portal

| Component | User Action | DB Table | Endpoint | Method | Request Body | Expected Response | Auth |
|-----------|-------------|----------|----------|--------|--------------|-------------------|------|
| Nutrition Overview | View KPIs | `members_diets`, `dietplans` | `/api/v1/nutritionist/dashboard/stats/` | GET | None | `{ active_diet_clients, avg_macro_compliance, indian_meal_plans, consultations_today }` | Nutritionist |
| Client Diet Plans | View assignments | `members_diets`, `dietplans`, `members` | `/api/v1/members-diets/?trainer_id={id}` | GET | `trainer_id` | `{ results: [...] }` | Nutritionist |
| Assign Diet | Assign diet | `members_diets` | `/api/v1/members-diets/` | POST | `{ member_id, dplan_id, trainer_id, start_date, end_date, status }` | `{ mem_diet_id, ... }` | Nutritionist |
| Indian Meal Library | View plans + meals | `dietplans`, `dietplan_meals` | `/api/v1/dietplans/?trainer_id={id}`, `/api/v1/dietplan-meals/?dplan_id={id}` | GET | `trainer_id`, `dplan_id` | `{ results: [...] }` | Nutritionist |
| Macro Compliance | View compliance | `members_diets`, `dietplans` | `/api/v1/nutritionist/compliance/` | GET | `trainer_id` | `{ results: [{ member_id, plan_name, kcal_pct, protein_pct }] }` | Nutritionist |
| Consultations | View/Complete | `activities`, `members_diets` | `/api/v1/activities/?trainer_id={id}`, `/api/v1/activities/{id}/complete/` | GET, PATCH | `{ activity_type, activity_date, remarks }` | `{ activity_id, ... }` | Nutritionist |
| Logout | Sign out | — | `/api/v1/auth/logout/` | POST | `{ refresh }` | `{ detail }` | Nutritionist |

---

## 4. Custom Business Endpoints (Non-REST)

| Endpoint | Method | Purpose | Tables | Auth |
|----------|--------|---------|--------|------|
| `/api/v1/auth/login/` | POST | Authenticate, return JWT pair | `members`, `trainers` | None |
| `/api/v1/auth/token/refresh/` | POST | Refresh access token | — | None |
| `/api/v1/auth/logout/` | POST | Blacklist refresh token | — | Access token |
| `/api/v1/auth/register/` | POST | Member self-registration | `members` | None |
| `/api/v1/auth/profile/` | GET/PATCH | Current user profile | `members` | Access token |
| `/api/v1/dashboard/stats/` | GET | Staff KPI aggregates | `members`, `payment`, `attendance`, `equipment` | Staff |
| `/api/v1/dashboard/weekly-chart/` | GET | Weekly check-ins + revenue | `payment`, `attendance` | Staff |
| `/api/v1/dashboard/plan-distribution/` | GET | Membership plan distribution | `member_membership`, `membership_plan` | Staff |
| `/api/v1/dashboard/peak-traffic/` | GET | Hourly traffic + trainer utilization | `attendance`, `trainers`, `trainer_specializations` | Staff |
| `/api/v1/trainer/dashboard/stats/` | GET | Trainer KPI aggregates | `members`, `member_workouts`, `attendance`, `equipment` | Trainer |
| `/api/v1/trainer/athletes/` | GET | Trainer's athlete roster | `members`, `member_workouts`, `workout_plans`, `attendance` | Trainer |
| `/api/v1/nutritionist/dashboard/stats/` | GET | Nutritionist KPI aggregates | `members_diets`, `dietplans` | Nutritionist |
| `/api/v1/nutritionist/compliance/` | GET | Client macro compliance | `members_diets`, `dietplans` | Nutritionist |
| `/api/v1/attendance/check-in/` | POST | Quick gate check-in | `attendance`, `member_membership` | Staff, Member |
| `/api/v1/member-workouts/{id}/complete/` | PATCH | Mark workout complete | `member_workouts` | Member, Trainer |
| `/api/v1/members-diets/{id}/complete/` | PATCH | Mark diet complete | `members_diets` | Member, Nutritionist |
| `/api/v1/members/{id}/qr-pass/` | GET | QR gate pass data | `members`, `member_membership`, `membership_plan` | Member |

---

## 5. Query Parameters, Pagination, Filtering, Sorting

All list endpoints support DRF conventions:

| Param | Type | Purpose | Example |
|-------|------|---------|---------|
| `page` | int | Page number | `?page=2` |
| `page_size` | int | Page size (max 100) | `?page_size=25` |
| `search` | string | Full-text search | `?search=rahul` |
| `ordering` | string | Sort field, `-` for desc | `?ordering=-join_date` |
| `status` | string | Filter by status | `?status=active` |
| `start_date` / `end_date` | date | Date range filter | `?start_date=2025-01-01&end_date=2025-12-31` |

Foreign-key scoped list endpoints:
- `?member_id={id}` — member-scoped resources
- `?trainer_id={id}` — trainer-scoped resources
- `?plan_id={id}` — plan-scoped resources
- `?dplan_id={id}` — diet-plan-scoped resources
- `?wplan_id={id}` — workout-plan-scoped resources
- `?mem_sub_id={id}` — membership-scoped resources
- `?event_id={id}` — event-scoped resources

---

## 6. Standard JSON Response Structures

### List Response (paginated)
```json
{
  "count": 100,
  "next": "http://localhost:8000/api/v1/members/?page=2",
  "previous": null,
  "results": [ { ... } ]
}
```

### Single Resource Response
```json
{
  "member_id": 1,
  "full_name": "Rahul Sharma",
  "phone_no": "9876543210",
  "email_id": "rahul.sharma@apexathletic.in",
  "join_date": "2025-01-15",
  "member_status": "active",
  "gender": "male"
}
```

### Error Response
```json
{
  "detail": "Error message",
  "field_errors": { "email_id": ["This field must be unique."] }
}
```

### Auth Login Response
```json
{
  "access": "eyJ...",
  "refresh": "eyJ...",
  "user": { "id": 1, "email": "...", "role": "member" }
}
```

---

## 7. Permissions Matrix

| Endpoint Pattern | Anonymous | Member | Staff | Trainer | Nutritionist |
|------------------|-----------|--------|-------|---------|--------------|
| `/api/v1/auth/*` (login, register, refresh) | ✅ | ✅ | ✅ | ✅ | ✅ |
| `/api/v1/auth/logout/` | ❌ | ✅ | ✅ | ✅ | ✅ |
| `/api/v1/auth/profile/` | ❌ | ✅ (own) | ✅ (own) | ✅ (own) | ✅ (own) |
| `/api/v1/members/` | ❌ | ✅ (own) | ✅ (all) | ✅ (read) | ✅ (read) |
| `/api/v1/trainers/` | ❌ | ✅ (read) | ✅ (all) | ✅ (read) | ✅ (read) |
| `/api/v1/membership-plans/` | ❌ | ✅ (read) | ✅ (all) | ✅ (read) | ✅ (read) |
| `/api/v1/equipment/` | ❌ | ✅ (read) | ✅ (all) | ✅ (all) | ✅ (read) |
| `/api/v1/member-memberships/` | ❌ | ✅ (own) | ✅ (all) | ✅ (read) | ✅ (read) |
| `/api/v1/payments/` | ❌ | ✅ (own) | ✅ (all) | ❌ | ❌ |
| `/api/v1/attendance/` | ❌ | ✅ (own) | ✅ (all) | ✅ (read) | ❌ |
| `/api/v1/workout-plans/` | ❌ | ✅ (read) | ✅ (all) | ✅ (own) | ❌ |
| `/api/v1/dietplans/` | ❌ | ✅ (read) | ✅ (all) | ❌ | ✅ (own) |
| `/api/v1/member-workouts/` | ❌ | ✅ (own) | ✅ (all) | ✅ (own) | ❌ |
| `/api/v1/members-diets/` | ❌ | ✅ (own) | ✅ (all) | ❌ | ✅ (own) |
| `/api/v1/trainer-schedules/` | ❌ | ✅ (read) | ✅ (all) | ✅ (own) | ❌ |
| `/api/v1/events/` | ❌ | ✅ (read) | ✅ (all) | ✅ (own) | ❌ |
| `/api/v1/activities/` | ❌ | ✅ (own) | ✅ (all) | ✅ (own) | ✅ (own) |
| `/api/v1/member-logs/` | ❌ | ❌ | ✅ (all) | ❌ | ❌ |
| Dashboard/stats endpoints | ❌ | ❌ | ✅ | ✅ | ✅ |

---

## 8. Frontend API Configuration Analysis (`src/services/api.js`)

**Existing endpoints (mock mode, unversioned):**

| Resource | Endpoint | Methods | Versioned? | Notes |
|----------|----------|---------|------------|-------|
| members | `/api/members` | list, get, create, update, remove | No | Missing auth |
| trainers | `/api/trainers` | list, get, create, update, remove | No | Missing auth |
| membership_plan | `/api/membership-plans` | list, get, create, update, remove | No | |
| equipment | `/api/equipment` | list, get, create, update, remove | No | |
| member_membership | `/api/member-memberships` | list, get, create, update, remove | No | |
| workout_plans | `/api/workout-plans` | list, get, create, update, remove | No | |
| dietplans | `/api/dietplans` | list, get, create, update, remove | No | |
| trainer_schedule | `/api/trainer-schedules` | list, get, create, update, remove | No | |
| events | `/api/events` | list, get, create, update, remove | No | |
| Payment | `/api/payments` | list, get, create, update, remove | No | Capitalized key inconsistency |
| Attendance | `/api/attendance` | list, get, create, update, remove | No | Capitalized key inconsistency |
| activities | `/api/activities` | list, get, create, update, remove | No | |
| dietplan_meals | `/api/dietplan-meals` | list, get, create, update, remove | No | |
| member_log | `/api/member-logs` | list, get, create, update, remove | No | Should be read-only |
| member_workouts | `/api/member-workouts` | list, get, create, update, remove | No | |
| members_diets | `/api/members-diets` | list, get, create, update, remove | No | |
| plan_features | `/api/plan-features` | list, get, create, update, remove | No | |
| trainer_specializations | `/api/trainer-specializations` | list, get, create, update, remove | No | |
| workout_plan_exercises | `/api/workout-plan-exercises` | list, get, create, update, remove | No | |

**Issues identified:**
1. No API versioning (`/api/` vs `/api/v1/`)
2. No authentication endpoints (login, logout, refresh, register, profile)
3. No custom business endpoints (check-in, complete, stats, dashboard, qr-pass, athletes)
4. Inconsistent resource naming (`Payment`, `Attendance` capitalized vs lowercase others)
5. No PATCH support (only PUT for full update)
6. No query parameter support (search, ordering, pagination, foreign-key filters)
7. `member_log` exposed with full CRUD but should be read-only audit log
8. `event_registrations` table missing from api.js (used in frontend but not in schema or api.js)
9. No error handling differentiation (all errors return empty/null silently)
10. No auth header/token management

**Missing resources (in schema, not in api.js):**
- `event_registrations` — used in frontend `MemberActivities` component, not in schema

---

## 9. Recommended Frontend API Service Structure

```typescript
// src/services/api.js — conceptual (not implemented as backend)
export const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1'

export const ENDPOINTS = {
  auth: {
    login: `${API_BASE}/auth/login/`,
    logout: `${API_BASE}/auth/logout/`,
    refresh: `${API_BASE}/auth/token/refresh/`,
    register: `${API_BASE}/auth/register/`,
    profile: `${API_BASE}/auth/profile/`,
  },
  members: `${API_BASE}/members/`,
  trainers: `${API_BASE}/trainers/`,
  membershipPlans: `${API_BASE}/membership-plans/`,
  planFeatures: `${API_BASE}/plan-features/`,
  equipment: `${API_BASE}/equipment/`,
  memberMemberships: `${API_BASE}/member-memberships/`,
  workoutPlans: `${API_BASE}/workout-plans/`,
  workoutPlanExercises: `${API_BASE}/workout-plan-exercises/`,
  dietPlans: `${API_BASE}/dietplans/`,
  dietPlanMeals: `${API_BASE}/dietplan-meals/`,
  memberWorkouts: `${API_BASE}/member-workouts/`,
  membersDiets: `${API_BASE}/members-diets/`,
  trainerSchedule: `${API_BASE}/trainer-schedules/`,
  trainerSpecializations: `${API_BASE}/trainer-specializations/`,
  events: `${API_BASE}/events/`,
  eventRegistrations: `${API_BASE}/event-registrations/`,
  payments: `${API_BASE}/payments/`,
  attendance: `${API_BASE}/attendance/`,
  activities: `${API_BASE}/activities/`,
  memberLogs: `${API_BASE}/member-logs/`,
  // Custom
  dashboardStats: `${API_BASE}/dashboard/stats/`,
  weeklyChart: `${API_BASE}/dashboard/weekly-chart/`,
  planDistribution: `${API_BASE}/dashboard/plan-distribution/`,
  peakTraffic: `${API_BASE}/dashboard/peak-traffic/`,
  trainerStats: `${API_BASE}/trainer/dashboard/stats/`,
  trainerAthletes: `${API_BASE}/trainer/athletes/`,
  nutritionistStats: `${API_BASE}/nutritionist/dashboard/stats/`,
  nutritionistCompliance: `${API_BASE}/nutritionist/compliance/`,
  attendanceCheckIn: `${API_BASE}/attendance/check-in/`,
  qrPass: (id) => `${API_BASE}/members/${id}/qr-pass/`,
  completeWorkout: (id) => `${API_BASE}/member-workouts/${id}/complete/`,
  completeDiet: (id) => `${API_BASE}/members-diets/${id}/complete/`,
}
```
