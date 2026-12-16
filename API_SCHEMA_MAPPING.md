# API Schema Mapping

**Source of truth:** 3NF-normalized `gym_management_system` schema  
**Target:** Django REST Framework API  
**Base URL:** `/api/v1/`  
**Status:** Proposed (documentation only)

---

## Database Schema Overview (19 tables)

| # | Table | Type | Primary Key | Key Relationships |
|---|-------|------|-------------|-------------------|
| 1 | `members` | Core entity | `member_id` | 1:N → `member_membership`, `member_workouts`, `members_diets`, `activities`, `member_log` |
| 2 | `trainers` | Core entity | `trainer_id` | 1:N → `trainer_specializations`, `workout_plans`, `dietplans`, `trainer_schedule`, `events`, `activities` |
| 3 | `trainer_specializations` | 1NF child | `spec_id` | N:1 → `trainers` |
| 4 | `membership_plan` | Core entity | `plan_id` | 1:N → `plan_features`, `member_membership` |
| 5 | `plan_features` | 1NF child | `feature_id` | N:1 → `membership_plan` |
| 6 | `equipment` | Core entity | `equip_id` | None (standalone) |
| 7 | `member_membership` | M:N junction | `mem_sub_id` | N:1 → `members`, `membership_plan`; 1:N → `payment`, `attendance` |
| 8 | `workout_plans` | Core entity | `wplan_id` | N:1 → `trainers`; 1:N → `workout_plan_exercises`, `member_workouts` |
| 9 | `workout_plan_exercises` | 1NF child | `exercise_id` | N:1 → `workout_plans` |
| 10 | `dietplans` | Core entity | `dplan_id` | N:1 → `trainers`; 1:N → `dietplan_meals`, `members_diets` |
| 11 | `dietplan_meals` | 1NF child | `meal_id` | N:1 → `dietplans` |
| 12 | `members_diets` | M:N junction | `mem_diet_id` | N:1 → `members`, `dietplans`, `trainers` |
| 13 | `member_workouts` | M:N junction | `mem_work_id` | N:1 → `members`, `workout_plans`, `trainers` |
| 14 | `trainer_schedule` | Core entity | `schedule_id` | N:1 → `trainers` |
| 15 | `events` | Core entity | `event_id` | N:1 → `trainers`; 1:N → `event_registrations` (NOT in schema) |
| 16 | `payment` | Transactional | `payment_id` | N:1 → `member_membership` (member_id derived transitively) |
| 17 | `attendance` | Transactional | `att_id` | N:1 → `member_membership` (member_id derived transitively) |
| 18 | `activities` | Log | `activity_id` | N:1 → `members`, `trainers` |
| 19 | `member_log` | Internal audit | `log_id` | N:1 → `members` (trigger-populated) |

**Note:** `event_registrations` is referenced by the frontend (`MemberActivities` component, mock data) but is NOT defined in the supplied database schema. See API_GAP_REPORT.md.

---

## Relationship Types

| Relationship | Tables | Cardinality | FK Column |
|--------------|--------|-------------|-----------|
| Member → Memberships | `members` → `member_membership` | 1:N | `member_membership.member_id` |
| Plan → Memberships | `membership_plan` → `member_membership` | 1:N | `member_membership.plan_id` |
| Membership → Payments | `member_membership` → `payment` | 1:N | `payment.mem_sub_id` |
| Membership → Attendance | `member_membership` → `attendance` | 1:N | `attendance.mem_sub_id` |
| Trainer → Specializations | `trainers` → `trainer_specializations` | 1:N | `trainer_specializations.trainer_id` |
| Trainer → Workout Plans | `trainers` → `workout_plans` | 1:N | `workout_plans.trainer_id` |
| Workout Plan → Exercises | `workout_plans` → `workout_plan_exercises` | 1:N | `workout_plan_exercises.wplan_id` |
| Trainer → Diet Plans | `trainers` → `dietplans` | 1:N | `dietplans.trainer_id` |
| Diet Plan → Meals | `dietplans` → `dietplan_meals` | 1:N | `dietplan_meals.dplan_id` |
| Member ↔ Diet Plan (via trainer) | `members_diets` | M:N junction | `member_id`, `dplan_id`, `trainer_id` |
| Member ↔ Workout Plan (via trainer) | `member_workouts` | M:N junction | `member_id`, `wplan_id`, `trainer_id` |
| Trainer → Schedule | `trainers` → `trainer_schedule` | 1:N | `trainer_schedule.trainer_id` |
| Trainer → Events | `trainers` → `events` | 1:N | `events.trainer_id` |
| Member → Activities | `members` → `activities` | 1:N | `activities.member_id` |
| Trainer → Activities | `trainers` → `activities` | 1:N | `activities.trainer_id` |
| Member → Log | `members` → `member_log` | 1:N | `member_log.member_id` |

---

## Table-by-Table API Mapping

### Table 1 — `members` (Core entity)

| Column | Type | Null | Default | API Field | Endpoint Coverage |
|--------|------|------|---------|-----------|-------------------|
| `member_id` | INT | NO | PK | `member_id` (read-only) | GET /members/{id}/ |
| `full_name` | VARCHAR(100) | NO | — | `full_name` | GET/POST/PUT/PATCH /members/ |
| `phone_no` | VARCHAR(10) | NO | — | `phone_no` | GET/POST/PUT/PATCH /members/ |
| `email_id` | VARCHAR(50) | NO | UNIQUE | `email_id` | GET/POST/PUT/PATCH /members/ |
| `join_date` | DATE | NO | — | `join_date` | GET/POST/PUT/PATCH /members/ |
| `member_status` | VARCHAR(50) | NO | 'active' | `member_status` | GET/POST/PUT/PATCH /members/ |
| `gender` | ENUM | NO | — | `gender` | GET/POST/PUT/PATCH /members/ |

**API resource:** `GET/POST /api/v1/members/`, `GET/PUT/PATCH/DELETE /api/v1/members/{id}/`  
**Auth:** IsAuthenticated (Staff: all; Member: own)  
**Frontend usage:** Landing login, Staff Members table, Member Portal profile, Trainer roster, Nutritionist client list

---

### Table 2 — `trainers` (Core entity)

| Column | Type | Null | Default | API Field | Endpoint Coverage |
|--------|------|------|---------|-----------|-------------------|
| `trainer_id` | INT | NO | PK | `trainer_id` (read-only) | GET /trainers/{id}/ |
| `trainer_name` | VARCHAR(100) | NO | — | `trainer_name` | GET/POST/PUT/PATCH /trainers/ |
| `phone_no` | VARCHAR(10) | NO | — | `phone_no` | GET/POST/PUT/PATCH /trainers/ |
| `email_id` | VARCHAR(50) | NO | UNIQUE | `email_id` | GET/POST/PUT/PATCH /trainers/ |
| `trainer_status` | VARCHAR(50) | NO | 'active' | `trainer_status` | GET/POST/PUT/PATCH /trainers/ |
| `hire_date` | DATE | NO | — | `hire_date` | GET/POST/PUT/PATCH /trainers/ |

**API resource:** `GET/POST /api/v1/trainers/`, `GET/PUT/PATCH/DELETE /api/v1/trainers/{id}/`  
**Custom:** `GET /api/v1/trainers/{id}/schedule/`, `/workout-plans/`, `/diet-plans/`  
**Auth:** IsAuthenticated  
**Frontend usage:** Staff Trainers table, Trainer portal header, class/trainer lookup

---

### Table 3 — `trainer_specializations` (1NF child)

| Column | Type | Null | Default | API Field | Endpoint Coverage |
|--------|------|------|---------|-----------|-------------------|
| `spec_id` | INT | NO | PK AI | `spec_id` (read-only) | GET /trainer-specializations/{id}/ |
| `trainer_id` | INT | NO | FK → trainers | `trainer_id` | GET/POST/PUT/PATCH /trainer-specializations/ |
| `specialization` | VARCHAR(100) | NO | — | `specialization` | GET/POST/PUT/PATCH /trainer-specializations/ |

**API resource:** `GET/POST /api/v1/trainer-specializations/`, `GET/PUT/PATCH/DELETE /api/v1/trainer-specializations/{id}/`  
**Auth:** IsAuthenticated (Staff write)  
**Frontend usage:** Staff Trainer Specializations table, Trainer peak-traffic utilization cards

---

### Table 4 — `membership_plan` (Core entity)

| Column | Type | Null | Default | Check | API Field | Endpoint Coverage |
|--------|------|------|---------|-------|-----------|-------------------|
| `plan_id` | INT | NO | PK | — | `plan_id` (read-only) | GET /membership-plans/{id}/ |
| `plan_name` | VARCHAR(80) | NO | — | — | `plan_name` | GET/POST/PUT/PATCH |
| `months` | INT | NO | — | months > 0 | `months` | GET/POST/PUT/PATCH |
| `price` | DECIMAL(10,2) | NO | — | price >= 0 | `price` | GET/POST/PUT/PATCH |
| `discount` | DECIMAL(5,2) | NO | 0.00 | 0–100 | `discount` | GET/POST/PUT/PATCH |
| `plan_status` | VARCHAR(20) | NO | 'Active' | — | `plan_status` | GET/POST/PUT/PATCH |

> Schema note: original DDL had `details TEXT(100)` but the 3NF version moved details to `plan_features`. The API omits `details` from `membership_plan` and serves plan features via `plan_features` resource.

**API resource:** `GET/POST /api/v1/membership-plans/`, `GET/PUT/PATCH/DELETE /api/v1/membership-plans/{id}/`  
**Custom:** `GET /api/v1/membership-plans/{id}/features/`  
**Auth:** IsAuthenticated (read all; write staff)  
**Frontend usage:** Landing membership tiers, Staff Plans table, Member membership detail

---

### Table 5 — `plan_features` (1NF child)

| Column | Type | Null | Default | API Field | Endpoint Coverage |
|--------|------|------|---------|-----------|-------------------|
| `feature_id` | INT | NO | PK AI | `feature_id` (read-only) | GET /plan-features/{id}/ |
| `plan_id` | INT | NO | FK → membership_plan | `plan_id` | GET/POST/PUT/PATCH /plan-features/ |
| `feature_text` | VARCHAR(150) | NO | — | `feature_text` | GET/POST/PUT/PATCH /plan-features/ |

**API resource:** `GET/POST /api/v1/plan-features/`, `GET/PUT/PATCH/DELETE /api/v1/plan-features/{id}/`  
**Auth:** IsAuthenticated (Staff write)  
**Frontend usage:** Staff Plan Features table

---

### Table 6 — `equipment` (Core entity)

| Column | Type | Null | Default | API Field | Endpoint Coverage |
|--------|------|------|---------|-----------|-------------------|
| `equip_id` | INT | NO | PK AI | `equip_id` (read-only) | GET /equipment/{id}/ |
| `equip_name` | VARCHAR(100) | NO | — | `equip_name` | GET/POST/PUT/PATCH /equipment/ |
| `type` | VARCHAR(50) | NO | — | `type` | GET/POST/PUT/PATCH /equipment/ |
| `buy_date` | DATE | NO | — | `buy_date` | GET/POST/PUT/PATCH /equipment/ |
| `service_date` | DATE | YES | — | `service_date` | GET/POST/PUT/PATCH /equipment/ |
| `condition_note` | VARCHAR(255) | YES | — | `condition_note` | GET/POST/PUT/PATCH /equipment/ |
| `status` | VARCHAR(20) | NO | 'working' | `status` | GET/POST/PUT/PATCH /equipment/ |

**API resource:** `GET/POST /api/v1/equipment/`, `GET/PUT/PATCH/DELETE /api/v1/equipment/{id}/`  
**Custom:** `PATCH /api/v1/equipment/{id}/status/`, `GET /api/v1/equipment/service-due/`  
**Auth:** IsAuthenticated (read all; write staff)  
**Frontend usage:** Staff Equipment table, Dashboard equipment health, Trainer floor/equipment

---

### Table 7 — `member_membership` (M:N junction)

| Column | Type | Null | Default | API Field | Endpoint Coverage |
|--------|------|------|---------|-----------|-------------------|
| `mem_sub_id` | INT | NO | PK | `mem_sub_id` (read-only) | GET /member-memberships/{id}/ |
| `member_id` | INT | NO | FK → members | `member_id` | GET/POST/PUT/PATCH /member-memberships/ |
| `plan_id` | INT | NO | FK → membership_plan | `plan_id` | GET/POST/PUT/PATCH /member-memberships/ |
| `start_date` | DATE | NO | — | `start_date` | GET/POST/PUT/PATCH /member-memberships/ |
| `end_date` | DATE | NO | — | `end_date` | GET/POST/PUT/PATCH /member-memberships/ |
| `paid_flag` | BOOLEAN | NO | FALSE | `paid_flag` | GET/POST/PUT/PATCH /member-memberships/ |
| `mem_sub_status` | VARCHAR(20) | NO | 'pending' | `mem_sub_status` | GET/POST/PUT/PATCH /member-memberships/ |

**API resource:** `GET/POST /api/v1/member-memberships/`, `GET/PUT/PATCH/DELETE /api/v1/member-memberships/{id}/`  
**Custom:** `PATCH /api/v1/member-memberships/{id}/status/`, `GET /api/v1/members/{id}/memberships/`  
**Auth:** IsAuthenticated (Staff: all; Member: own)  
**Frontend usage:** Staff Member Membership table, Member membership detail, Scan member QR, Invoice history lookup

---

### Table 8 — `workout_plans` (Core entity)

| Column | Type | Null | Default | API Field | Endpoint Coverage |
|--------|------|------|---------|-----------|-------------------|
| `wplan_id` | INT | NO | PK | `wplan_id` (read-only) | GET /workout-plans/{id}/ |
| `trainer_id` | INT | NO | FK → trainers | `trainer_id` | GET/POST/PUT/PATCH /workout-plans/ |
| `title` | VARCHAR(100) | NO | — | `title` | GET/POST/PUT/PATCH /workout-plans/ |
| `goal` | VARCHAR(60) | NO | — | `goal` | GET/POST/PUT/PATCH /workout-plans/ |
| `level` | VARCHAR(30) | NO | — | `level` | GET/POST/PUT/PATCH /workout-plans/ |
| `status` | VARCHAR(20) | NO | 'active' | `status` | GET/POST/PUT/PATCH /workout-plans/ |

> Schema note: original DDL had `exercises TEXT NOT NULL`; the 3NF version moved exercises to `workout_plan_exercises`. The API omits `exercises` from `workout_plans` and serves them via `workout_plan_exercises` resource.

**API resource:** `GET/POST /api/v1/workout-plans/`, `GET/PUT/PATCH/DELETE /api/v1/workout-plans/{id}/`  
**Custom:** `GET /api/v1/trainers/{id}/workout-plans/`  
**Auth:** IsAuthenticated (Trainer: own plans; Staff: all)  
**Frontend usage:** Staff Workout Plans table, Trainer programming, Member workout switcher, Athlete roster

---

### Table 9 — `workout_plan_exercises` (1NF child)

| Column | Type | Null | Default | API Field | Endpoint Coverage |
|--------|------|------|---------|-----------|-------------------|
| `exercise_id` | INT | NO | PK AI | `exercise_id` (read-only) | GET /workout-plan-exercises/{id}/ |
| `wplan_id` | INT | NO | FK → workout_plans | `wplan_id` | GET/POST/PUT/PATCH /workout-plan-exercises/ |
| `exercise_name` | VARCHAR(100) | NO | — | `exercise_name` | GET/POST/PUT/PATCH /workout-plan-exercises/ |
| `sets_reps` | VARCHAR(60) | NO | — | `sets_reps` | GET/POST/PUT/PATCH /workout-plan-exercises/ |

**API resource:** `GET/POST /api/v1/workout-plan-exercises/`, `GET/PUT/PATCH/DELETE /api/v1/workout-plan-exercises/{id}/`  
**Custom:** `GET /api/v1/workout-plans/{id}/exercises/`  
**Auth:** IsAuthenticated (Trainer: own plan exercises)  
**Frontend usage:** Staff Workout Exercises table, Member workout session checklist, Trainer routine exercises modal

---

### Table 10 — `dietplans` (Core entity)

| Column | Type | Null | Default | API Field | Endpoint Coverage |
|--------|------|------|---------|-----------|-------------------|
| `dplan_id` | INT | NO | PK | `dplan_id` (read-only) | GET /dietplans/{id}/ |
| `trainer_id` | INT | NO | FK → trainers | `trainer_id` | GET/POST/PUT/PATCH /dietplans/ |
| `plan_name` | VARCHAR(100) | NO | — | `plan_name` | GET/POST/PUT/PATCH /dietplans/ |
| `calories` | INT | NO | — | `calories` | GET/POST/PUT/PATCH /dietplans/ |
| `protein` | INT | NO | — | `protein` | GET/POST/PUT/PATCH /dietplans/ |
| `status` | VARCHAR(20) | NO | 'active' | `status` | GET/POST/PUT/PATCH /dietplans/ |

> Schema note: original DDL had `meal_guide TEXT NOT NULL`; the 3NF version moved meals to `dietplan_meals`. The API omits `meal_guide` from `dietplans` and serves meals via `dietplan_meals` resource.

**API resource:** `GET/POST /api/v1/dietplans/`, `GET/PUT/PATCH/DELETE /api/v1/dietplans/{id}/`  
**Custom:** `GET /api/v1/trainers/{id}/diet-plans/`  
**Auth:** IsAuthenticated (Nutritionist/Trainer: own; Staff: all; Member: read)  
**Frontend usage:** Staff Diet Plans table, Nutritionist library, Member meal recipes, Client compliance list

---

### Table 11 — `dietplan_meals` (1NF child)

| Column | Type | Null | Default | API Field | Endpoint Coverage |
|--------|------|------|---------|-----------|-------------------|
| `meal_id` | INT | NO | PK AI | `meal_id` (read-only) | GET /dietplan-meals/{id}/ |
| `dplan_id` | INT | NO | FK → dietplans | `dplan_id` | GET/POST/PUT/PATCH /dietplan-meals/ |
| `meal_type` | VARCHAR(30) | NO | — | `meal_type` | GET/POST/PUT/PATCH /dietplan-meals/ |
| `food_item` | VARCHAR(200) | NO | — | `food_item` | GET/POST/PUT/PATCH /dietplan-meals/ |

**API resource:** `GET/POST /api/v1/dietplan-meals/`, `GET/PUT/PATCH/DELETE /api/v1/dietplan-meals/{id}/`  
**Custom:** `GET /api/v1/dietplans/{id}/meals/`  
**Auth:** IsAuthenticated (owner write; all read)  
**Frontend usage:** Staff Diet Plan Meals table, Member meal recipes, Nutritionist meal library

---

### Table 12 — `members_diets` (M:N junction)

| Column | Type | Null | Default | API Field | Endpoint Coverage |
|--------|------|------|---------|-----------|-------------------|
| `mem_diet_id` | INT | NO | PK | `mem_diet_id` (read-only) | GET /members-diets/{id}/ |
| `member_id` | INT | NO | FK → members | `member_id` | GET/POST/PUT/PATCH /members-diets/ |
| `dplan_id` | INT | NO | FK → dietplans | `dplan_id` | GET/POST/PUT/PATCH /members-diets/ |
| `trainer_id` | INT | NO | FK → trainers | `trainer_id` | GET/POST/PUT/PATCH /members-diets/ |
| `start_date` | DATE | NO | — | `start_date` | GET/POST/PUT/PATCH /members-diets/ |
| `end_date` | DATE | NO | — | `end_date` | GET/POST/PUT/PATCH /members-diets/ |
| `status` | VARCHAR(20) | NO | 'active' | `status` | GET/POST/PUT/PATCH /members-diets/ |

**API resource:** `GET/POST /api/v1/members-diets/`, `GET/PUT/PATCH/DELETE /api/v1/members-diets/{id}/`  
**Custom:** `PATCH /api/v1/members-diets/{id}/status/`, `GET /api/v1/members/{id}/diets/`  
**Auth:** IsAuthenticated (Nutritionist/Staff: all; Member: own)  
**Frontend usage:** Staff Members Diets table, Nutritionist client compliance + assign diet, Member diet switcher

---

### Table 13 — `member_workouts` (M:N junction)

| Column | Type | Null | Default | API Field | Endpoint Coverage |
|--------|------|------|---------|-----------|-------------------|
| `mem_work_id` | INT | NO | PK | `mem_work_id` (read-only) | GET /member-workouts/{id}/ |
| `member_id` | INT | NO | FK → members | `member_id` | GET/POST/PUT/PATCH /member-workouts/ |
| `wplan_id` | INT | NO | FK → workout_plans | `wplan_id` | GET/POST/PUT/PATCH /member-workouts/ |
| `trainer_id` | INT | NO | FK → trainers | `trainer_id` | GET/POST/PUT/PATCH /member-workouts/ |
| `start_date` | DATE | NO | — | `start_date` | GET/POST/PUT/PATCH /member-workouts/ |
| `end_date` | DATE | NO | — | `end_date` | GET/POST/PUT/PATCH /member-workouts/ |
| `status` | VARCHAR(20) | NO | 'active' | `status` | GET/POST/PUT/PATCH /member-workouts/ |

**API resource:** `GET/POST /api/v1/member-workouts/`, `GET/PUT/PATCH/DELETE /api/v1/member-workouts/{id}/`  
**Custom:** `PATCH /api/v1/member-workouts/{id}/complete/`, `GET /api/v1/members/{id}/workouts/`  
**Auth:** IsAuthenticated (Trainer/Staff: all; Member: own)  
**Frontend usage:** Staff Member Workouts table, Trainer assign routine, Member workout switcher, Athlete roster

---

### Table 14 — `trainer_schedule` (Core entity)

| Column | Type | Null | Default | API Field | Endpoint Coverage |
|--------|------|------|---------|-----------|-------------------|
| `schedule_id` | INT | NO | PK | `schedule_id` (read-only) | GET /trainer-schedules/{id}/ |
| `trainer_id` | INT | NO | FK → trainers | `trainer_id` | GET/POST/PUT/PATCH /trainer-schedules/ |
| `work_day` | VARCHAR(15) | NO | — | `work_day` | GET/POST/PUT/PATCH /trainer-schedules/ |
| `shift_start` | TIME | NO | — | `shift_start` | GET/POST/PUT/PATCH /trainer-schedules/ |
| `shift_end` | TIME | NO | — | `shift_end` | GET/POST/PUT/PATCH /trainer-schedules/ |
| `floor_area` | VARCHAR(60) | NO | — | `floor_area` | GET/POST/PUT/PATCH /trainer-schedules/ |
| `status` | VARCHAR(20) | NO | 'active' | `status` | GET/POST/PUT/PATCH /trainer-schedules/ |

**API resource:** `GET/POST /api/v1/trainer-schedules/`, `GET/PUT/PATCH/DELETE /api/v1/trainer-schedules/{id}/`  
**Custom:** `PATCH /api/v1/trainer-schedules/{id}/complete/`, `GET /api/v1/trainers/{id}/schedule/`  
**Auth:** IsAuthenticated (Staff: all; Trainer: own)  
**Frontend usage:** Staff Trainer Schedule table, Trainer coaching schedule + today's queue, Dashboard schedule/events

---

### Table 15 — `events` (Core entity)

| Column | Type | Null | Default | Check | API Field | Endpoint Coverage |
|--------|------|------|---------|-------|-----------|-------------------|
| `event_id` | INT | NO | PK | — | `event_id` (read-only) | GET /events/{id}/ |
| `trainer_id` | INT | NO | FK → trainers | — | `trainer_id` | GET/POST/PUT/PATCH /events/ |
| `title` | VARCHAR(50) | NO | — | — | `title` | GET/POST/PUT/PATCH /events/ |
| `event_date` | DATE | NO | — | — | `event_date` | GET/POST/PUT/PATCH /events/ |
| `max_people` | INT | NO | — | > 0 | `max_people` | GET/POST/PUT/PATCH /events/ |
| `fee` | DECIMAL(10,2) | NO | 0.00 | >= 0 | `fee` | GET/POST/PUT/PATCH /events/ |
| `status` | VARCHAR(20) | NO | 'upcoming' | — | `status` | GET/POST/PUT/PATCH /events/ |

**API resource:** `GET/POST /api/v1/events/`, `GET/PUT/PATCH/DELETE /api/v1/events/{id}/`  
**Custom:** `PATCH /api/v1/events/{id}/fee/`, `GET/POST/DELETE /api/v1/events/{id}/register/`  
**Auth:** IsAuthenticated (Trainer/Staff: write own; Member: read + register)  
**Frontend usage:** Staff Events table, Dashboard events, Member activities & events (join event)

---

### Table 16 — `payment` (Transactional)

| Column | Type | Null | Default | Check | API Field | Endpoint Coverage |
|--------|------|------|---------|-------|-----------|-------------------|
| `payment_id` | INT | NO | PK | — | `payment_id` (read-only) | GET /payments/{id}/ |
| `mem_sub_id` | INT | NO | FK → member_membership | — | `mem_sub_id` | GET/POST/PUT/PATCH /payments/ |
| `amount` | DECIMAL(10,2) | NO | — | > 0 | `amount` | GET/POST/PUT/PATCH /payments/ |
| `pay_mode` | VARCHAR(30) | NO | — | — | `pay_mode` | GET/POST/PUT/PATCH /payments/ |
| `pay_date` | DATETIME | NO | CURRENT_TIMESTAMP | — | `pay_date` | GET/POST/PUT/PATCH /payments/ |
| `status` | VARCHAR(20) | NO | 'paid' | — | `status` | GET/POST/PUT/PATCH /payments/ |

> 3NF note: `member_id` is NOT stored directly on `payment`; it is derived transitively via `mem_sub_id → member_membership.member_id`. The API should expose `member_id` as a read-only derived field (or allow filtering by `member_id` which resolves through the join).

**API resource:** `GET/POST /api/v1/payments/`, `GET/PUT/PATCH/DELETE /api/v1/payments/{id}/`  
**Custom:** `GET /api/v1/member-memberships/{id}/payments/`, `GET /api/v1/payments/revenue-summary/`  
**Auth:** IsAuthenticated (Staff: all; Member: own)  
**Frontend usage:** Staff Payments table, Dashboard revenue, Member invoice history

---

### Table 17 — `attendance` (Transactional)

| Column | Type | Null | Default | API Field | Endpoint Coverage |
|--------|------|------|---------|-----------|-------------------|
| `att_id` | INT | NO | PK | `att_id` (read-only) | GET /attendance/{id}/ |
| `mem_sub_id` | INT | NO | FK → member_membership | `mem_sub_id` | GET/POST/PUT/PATCH /attendance/ |
| `visit_date` | DATE | NO | — | `visit_date` | GET/POST/PUT/PATCH /attendance/ |
| `in_time` | TIME | NO | — | `in_time` | GET/POST/PUT/PATCH /attendance/ |
| `out_time` | TIME | YES | — | `out_time` | GET/POST/PUT/PATCH /attendance/ |
| `status` | VARCHAR(20) | NO | 'checked_in' | `status` | GET/POST/PUT/PATCH /attendance/ |

> 3NF note: `member_id` is NOT stored directly on `attendance`; derived transitively via `mem_sub_id → member_membership.member_id`.

**API resource:** `GET/POST /api/v1/attendance/`, `GET/PUT/PATCH/DELETE /api/v1/attendance/{id}/`  
**Custom:** `POST /api/v1/attendance/check-in/`, `PATCH /api/v1/attendance/{id}/check-out/`, `GET /api/v1/attendance/today/`, `GET /api/v1/members/{id}/attendance/`  
**Auth:** IsAuthenticated (Staff: all; Member: own + check-in)  
**Frontend usage:** Staff Attendance table, Dashboard check-ins, Member my attendance, Quick check-in, Scan member QR gate check-in

---

### Table 18 — `activities` (Log)

| Column | Type | Null | Default | API Field | Endpoint Coverage |
|--------|------|------|---------|-----------|-------------------|
| `activity_id` | INT | NO | PK | `activity_id` (read-only) | GET /activities/{id}/ |
| `member_id` | INT | NO | FK → members | `member_id` | GET/POST/PUT/PATCH /activities/ |
| `trainer_id` | INT | NO | FK → trainers | `trainer_id` | GET/POST/PUT/PATCH /activities/ |
| `activity_type` | VARCHAR(30) | NO | — | `activity_type` | GET/POST/PUT/PATCH /activities/ |
| `activity_date` | DATE | NO | — | `activity_date` | GET/POST/PUT/PATCH /activities/ |
| `remarks` | TEXT | YES | — | `remarks` | GET/POST/PUT/PATCH /activities/ |
| `status` | VARCHAR(20) | NO | 'completed' | `status` | GET/POST/PUT/PATCH /activities/ |

**API resource:** `GET/POST /api/v1/activities/`, `GET/PUT/PATCH/DELETE /api/v1/activities/{id}/`  
**Custom:** `PATCH /api/v1/activities/{id}/complete/`, `GET /api/v1/members/{id}/activities/`, `GET /api/v1/trainers/{id}/activities/`  
**Auth:** IsAuthenticated (Trainer/Nutritionist/Staff: write; Member: own read)  
**Frontend usage:** Staff Activities table, Nutritionist consultations, Member activity logs

---

### Table 19 — `member_log` (Internal audit)

| Column | Type | Null | Default | API Field | Endpoint Coverage |
|--------|------|------|---------|-----------|-------------------|
| `log_id` | INT | NO | PK AI | `log_id` (read-only) | GET /member-logs/{id}/ |
| `member_id` | INT | NO | FK → members | `member_id` | GET /member-logs/ |
| `action_type` | VARCHAR(20) | NO | — | `action_type` | GET /member-logs/ |
| `logged_at` | DATETIME | NO | CURRENT_TIMESTAMP | `logged_at` | GET /member-logs/ |

**API resource:** `GET /api/v1/member-logs/`, `GET /api/v1/member-logs/{id}/` (READ-ONLY)  
**Auth:** IsAuthenticated (Staff only)  
**Frontend usage:** Staff Member Log table  
**Restriction:** POST/PUT/PATCH/DELETE NOT exposed — table is trigger-populated internally

---

## Tables NOT in Schema but Referenced by Frontend

| Table | Referenced In | Columns (mock) | Status |
|-------|---------------|----------------|--------|
| `event_registrations` | `MemberActivities` component, `TABLES` map, mock data | `reg_id`, `event_id`, `member_id`, `reg_date`, `status` | **MISSING from schema** — must be added or handled via custom endpoint on `events` |

---

## Stored Procedures → API Equivalents

| Stored Procedure | Signature | API Equivalent Endpoint |
|------------------|-----------|-------------------------|
| `show_dietplans()` | (none) | `GET /api/v1/dietplans/` |
| `membersworkout1(in p_status varchar(20))` | status filter | `GET /api/v1/member-workouts/?status={p_status}` |
| `memberstotal(out total int)` | count out | `GET /api/v1/dashboard/stats/` (includes active_members count) |
| `eventfeeupdation(in nameoftitle varchar(20), in new_fee decimal(10,2))` | update fee by title | `PATCH /api/v1/events/{id}/fee/` (by event_id; title lookup optional) |

---

## Uniqueness Constraints → API Validation

| Constraint | Table | API Behavior |
|------------|-------|--------------|
| `email_id` UNIQUE | `members` | 400 on duplicate email on POST/PUT/PATCH |
| `email_id` UNIQUE | `trainers` | 400 on duplicate email on POST/PUT/PATCH |
| `plan_id` PK | `membership_plan` | 404 if not found; 400 on duplicate on create |
| `member_id` PK | `members` | Auto-generated / client-supplied; 400 on conflict |
| CHECK `months > 0` | `membership_plan` | 400 if months <= 0 |
| CHECK `price >= 0` | `membership_plan` | 400 if price < 0 |
| CHECK `discount 0–100` | `membership_plan` | 400 if out of range |
| CHECK `max_people > 0` | `events` | 400 if max_people <= 0 |
| CHECK `fee >= 0` | `events` | 400 if fee < 0 |
| CHECK `amount > 0` | `payment` | 400 if amount <= 0 |

---

## Default Values → API Behavior

| Field | Table | Default | API Behavior |
|-------|-------|---------|--------------|
| `member_status` | `members` | 'active' | Optional on create; defaults to 'active' |
| `trainer_status` | `trainers` | 'active' | Optional on create; defaults to 'active' |
| `plan_status` | `membership_plan` | 'Active' | Optional on create; defaults to 'Active' |
| `discount` | `membership_plan` | 0.00 | Optional on create; defaults to 0.00 |
| `status` | `equipment` | 'working' | Optional on create; defaults to 'working' |
| `paid_flag` | `member_membership` | FALSE | Optional on create; defaults to FALSE |
| `mem_sub_status` | `member_membership` | 'pending' | Optional on create; defaults to 'pending' |
| `status` | `workout_plans` | 'active' | Optional on create; defaults to 'active' |
| `status` | `dietplans` | 'active' | Optional on create; defaults to 'active' |
| `status` | `members_diets` | 'active' | Optional on create; defaults to 'active' |
| `status` | `member_workouts` | 'active' | Optional on create; defaults to 'active' |
| `status` | `trainer_schedule` | 'active' | Optional on create; defaults to 'active' |
| `status` | `events` | 'upcoming' | Optional on create; defaults to 'upcoming' |
| `status` | `payment` | 'paid' | Optional on create; defaults to 'paid' |
| `status` | `attendance` | 'checked_in' | Optional on create; defaults to 'checked_in' |
| `status` | `activities` | 'completed' | Optional on create; defaults to 'completed' |
| `pay_date` | `payment` | CURRENT_TIMESTAMP | Optional; server-set if omitted |
| `logged_at` | `member_log` | CURRENT_TIMESTAMP | Server-set; read-only |
