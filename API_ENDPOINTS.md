# API Endpoints Inventory

**Project:** GymOS / Apex Athletic — Club Management Platform  
**Base URL:** `http://localhost:8000/api/v1/`  
**Target:** Django REST Framework (DRF)  
**Auth:** JWT (access + refresh tokens)  
**Status:** Proposed (not implemented)

---

## Convention Summary

| Item | Convention |
|------|------------|
| Versioning | URL path versioning: `/api/v1/` |
| Resource naming | kebab-case plural nouns (`membership-plans`, `member-memberships`) |
| List endpoint | `GET /api/v1/{resource}/` (paginated) |
| Detail endpoint | `GET /api/v1/{resource}/{id}/` |
| Create | `POST /api/v1/{resource}/` |
| Full update | `PUT /api/v1/{resource}/{id}/` |
| Partial update | `PATCH /api/v1/{resource}/{id}/` |
| Delete | `DELETE /api/v1/{resource}/{id}/` |
| Custom actions | `POST/PATCH /api/v1/{resource}/{id}/{action}/` |
| Pagination | `page`, `page_size` (DRF default pagination) |
| Search | `search` query param |
| Ordering | `ordering` query param (`-` prefix for descending) |
| Date format | ISO 8601 (`YYYY-MM-DD`, `YYYY-MM-DDTHH:MM:SS`) |
| Decimal format | String in JSON (e.g. `"1999.00"`) |
| Time format | `HH:MM:SS` |
| Boolean | `true` / `false` |
| Status codes | 200 OK, 201 Created, 204 No Content, 400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found, 409 Conflict |

---

## Module 1 — Authentication

| # | Endpoint | Method | Purpose | Related Tables | Required Request Fields | Optional Request Fields | Query Params | Expected JSON Response | Status Codes | Auth / Permissions |
|---|----------|--------|---------|----------------|-------------------------|-------------------------|--------------|------------------------|--------------|-------------------|
| 1.1 | `/api/v1/auth/login/` | POST | Authenticate user; return access + refresh tokens + user + role | `members`, `trainers` | `email`, `password` | `role` (member, staff, trainer, nutritionist) | None | `{ "access": "str", "refresh": "str", "user": { "id": int, "email": "str", "role": "str" } }` | 200, 400, 401 | None (AllowAny) |
| 1.2 | `/api/v1/auth/logout/` | POST | Invalidate/blacklist refresh token | — | `refresh` | None | None | `{ "detail": "str" }` | 200, 400 | IsAuthenticated |
| 1.3 | `/api/v1/auth/token/refresh/` | POST | Issue new access token from refresh token | — | `refresh` | None | None | `{ "access": "str" }` | 200, 400, 401 | None (AllowAny) |
| 1.4 | `/api/v1/auth/register/` | POST | Member self-registration | `members` | `full_name`, `phone_no`, `email_id`, `password`, `gender`, `join_date` | `member_status` | None | `{ "member_id": int, "full_name": "str", "email_id": "str", "member_status": "str" }` | 201, 400 | None (AllowAny) |
| 1.5 | `/api/v1/auth/profile/` | GET | Retrieve current authenticated user profile | `members`, `trainers` | None | None | None | `{ "id": int, "full_name": "str", "email_id": "str", "role": "str", ... }` | 200, 401 | IsAuthenticated |
| 1.6 | `/api/v1/auth/profile/` | PATCH | Partially update current user profile | `members`, `trainers` | None | `phone_no`, `email_id`, `member_status`/`trainer_status` | None | Updated user object | 200, 400 | IsAuthenticated (own resource) |

---

## Module 2 — Members

| # | Endpoint | Method | Purpose | Related Tables | Required Request Fields | Optional Request Fields | Query Params | Expected JSON Response | Status Codes | Auth / Permissions |
|---|----------|--------|---------|----------------|-------------------------|-------------------------|--------------|------------------------|--------------|-------------------|
| 2.1 | `/api/v1/members/` | GET | List all members (paginated, searchable) | `members` | None | None | `page`, `page_size`, `search`, `ordering`, `status`, `gender`, `member_status` | `{ "count": int, "next": "str\|null", "previous": "str\|null", "results": [ {...} ] }` | 200, 401, 403 | IsAuthenticated (Staff: all; Member: own) |
| 2.2 | `/api/v1/members/{id}/` | GET | Retrieve single member | `members` | None | None | None | `{ "member_id": int, "full_name": "str", "phone_no": "str", "email_id": "str", "join_date": "date", "member_status": "str", "gender": "str" }` | 200, 401, 403, 404 | IsAuthenticated |
| 2.3 | `/api/v1/members/` | POST | Create a new member | `members` | `full_name`, `phone_no`, `email_id`, `join_date`, `gender` | `member_status` | None | Created member object | 201, 400 | IsAdminUser / Staff |
| 2.4 | `/api/v1/members/{id}/` | PUT | Fully update a member | `members` | All required fields | `member_status` | None | Updated member object | 200, 400, 403, 404 | IsAdminUser / Staff |
| 2.5 | `/api/v1/members/{id}/` | PATCH | Partially update a member | `members` | None | Any member field | None | Updated member object | 200, 400, 403, 404 | IsAdminUser / Staff |
| 2.6 | `/api/v1/members/{id}/` | DELETE | Delete a member | `members` | None | None | None | `{}` (204) | 204, 403, 404 | IsAdminUser / Staff |
| 2.7 | `/api/v1/members/{id}/memberships/` | GET | List memberships for a member | `member_membership`, `membership_plan` | None | None | `page`, `page_size`, `mem_sub_status`, `paid_flag` | `{ "count": int, "results": [ { "mem_sub_id": int, "plan_id": int, "plan_name": "str", "start_date": "date", "end_date": "date", "status": "str" } ] }` | 200, 401, 403, 404 | IsAuthenticated (own or staff) |
| 2.8 | `/api/v1/members/{id}/payments/` | GET | List payments/invoice history for a member | `payment`, `member_membership` | None | None | `page`, `page_size`, `status`, `pay_date` | `{ "count": int, "results": [ { "payment_id": int, "amount": "str", "pay_mode": "str", "pay_date": "datetime", "status": "str" } ] }` | 200, 401, 403, 404 | IsAuthenticated (own or staff) |
| 2.9 | `/api/v1/members/{id}/attendance/` | GET | List attendance for a member | `attendance`, `member_membership` | None | None | `page`, `page_size`, `visit_date`, `status` | `{ "count": int, "results": [ { "att_id": int, "visit_date": "date", "in_time": "time", "out_time": "time\|null", "status": "str" } ] }` | 200, 401, 403, 404 | IsAuthenticated (own or staff) |
| 2.10 | `/api/v1/members/{id}/qr-pass/` | GET | Generate QR gate pass data | `members`, `member_membership`, `membership_plan` | None | None | None | `{ "member_id": int, "full_name": "str", "membership_tier": "str", "status": "str", "valid_until": "date\|null", "qr_payload": "str" }` | 200, 401, 403, 404 | IsAuthenticated (member own) |

---

## Module 3 — Trainers

| # | Endpoint | Method | Purpose | Related Tables | Required Request Fields | Optional Request Fields | Query Params | Expected JSON Response | Status Codes | Auth / Permissions |
|---|----------|--------|---------|----------------|-------------------------|-------------------------|--------------|------------------------|--------------|-------------------|
| 3.1 | `/api/v1/trainers/` | GET | List trainers | `trainers`, `trainer_specializations` | None | None | `page`, `page_size`, `search`, `ordering`, `trainer_status`, `specialization` | Paginated list of trainer objects (with nested specializations) | 200, 401, 403 | IsAuthenticated |
| 3.2 | `/api/v1/trainers/{id}/` | GET | Retrieve single trainer | `trainers` | None | None | None | `{ "trainer_id": int, "trainer_name": "str", "phone_no": "str", "email_id": "str", "specialization": "str\|null", "trainer_status": "str", "hire_date": "date" }` | 200, 401, 403, 404 | IsAuthenticated |
| 3.3 | `/api/v1/trainers/` | POST | Create a trainer | `trainers` | `trainer_name`, `phone_no`, `email_id`, `hire_date` | `specialization`, `trainer_status` | None | Created trainer object | 201, 400 | IsAdminUser / Staff |
| 3.4 | `/api/v1/trainers/{id}/` | PUT | Fully update a trainer | `trainers` | All required fields | `specialization`, `trainer_status` | None | Updated trainer object | 200, 400, 403, 404 | IsAdminUser / Staff |
| 3.5 | `/api/v1/trainers/{id}/` | PATCH | Partially update a trainer | `trainers` | None | Any trainer field | None | Updated trainer object | 200, 400, 403, 404 | IsAdminUser / Staff |
| 3.6 | `/api/v1/trainers/{id}/` | DELETE | Delete a trainer | `trainers` | None | None | None | `{}` (204) | 204, 403, 404 | IsAdminUser / Staff |
| 3.7 | `/api/v1/trainers/{id}/schedule/` | GET | List trainer's shift schedule | `trainer_schedule` | None | None | `work_day`, `status` | `{ "count": int, "results": [ {...} ] }` | 200, 401, 403, 404 | IsAuthenticated |
| 3.8 | `/api/v1/trainers/{id}/workout-plans/` | GET | List trainer's workout plans | `workout_plans` | None | None | `status`, `goal`, `level` | `{ "count": int, "results": [ {...} ] }` | 200, 401, 403, 404 | IsAuthenticated |
| 3.9 | `/api/v1/trainers/{id}/diet-plans/` | GET | List trainer's diet plans | `dietplans` | None | None | `status` | `{ "count": int, "results": [ {...} ] }` | 200, 401, 403, 404 | IsAuthenticated |

---

## Module 4 — Trainer Specializations

| # | Endpoint | Method | Purpose | Related Tables | Required Request Fields | Optional Request Fields | Query Params | Expected JSON Response | Status Codes | Auth / Permissions |
|---|----------|--------|---------|----------------|-------------------------|-------------------------|--------------|------------------------|--------------|-------------------|
| 4.1 | `/api/v1/trainer-specializations/` | GET | List specializations | `trainer_specializations` | None | None | `trainer_id` | Paginated list | 200, 401 | IsAuthenticated |
| 4.2 | `/api/v1/trainer-specializations/{id}/` | GET | Retrieve specialization | `trainer_specializations` | None | None | None | `{ "spec_id": int, "trainer_id": int, "specialization": "str" }` | 200, 401, 404 | IsAuthenticated |
| 4.3 | `/api/v1/trainer-specializations/` | POST | Create specialization | `trainer_specializations` | `trainer_id`, `specialization` | None | None | Created object | 201, 400 | IsAdminUser / Staff |
| 4.4 | `/api/v1/trainer-specializations/{id}/` | PUT | Fully update specialization | `trainer_specializations` | `trainer_id`, `specialization` | None | None | Updated object | 200, 400, 403, 404 | IsAdminUser / Staff |
| 4.5 | `/api/v1/trainer-specializations/{id}/` | PATCH | Partially update specialization | `trainer_specializations` | None | `specialization` | None | Updated object | 200, 400, 403, 404 | IsAdminUser / Staff |
| 4.6 | `/api/v1/trainer-specializations/{id}/` | DELETE | Delete specialization | `trainer_specializations` | None | None | None | `{}` (204) | 204, 403, 404 | IsAdminUser / Staff |

---

## Module 5 — Membership Plans

| # | Endpoint | Method | Purpose | Related Tables | Required Request Fields | Optional Request Fields | Query Params | Expected JSON Response | Status Codes | Auth / Permissions |
|---|----------|--------|---------|----------------|-------------------------|-------------------------|--------------|------------------------|--------------|-------------------|
| 5.1 | `/api/v1/membership-plans/` | GET | List membership plans | `membership_plan`, `plan_features` | None | None | `page`, `page_size`, `search`, `ordering`, `plan_status`, `months` | Paginated list (features nested optionally) | 200, 401 | IsAuthenticated |
| 5.2 | `/api/v1/membership-plans/{id}/` | GET | Retrieve single plan | `membership_plan` | None | None | None | `{ "plan_id": int, "plan_name": "str", "months": int, "price": "str", "discount": "str", "details": "str\|null", "plan_status": "str" }` | 200, 401, 404 | IsAuthenticated |
| 5.3 | `/api/v1/membership-plans/` | POST | Create plan | `membership_plan` | `plan_name`, `months`, `price` | `discount`, `details`, `plan_status` | None | Created object | 201, 400 | IsAdminUser / Staff |
| 5.4 | `/api/v1/membership-plans/{id}/` | PUT | Fully update plan | `membership_plan` | All required fields | `discount`, `details`, `plan_status` | None | Updated object | 200, 400, 403, 404 | IsAdminUser / Staff |
| 5.5 | `/api/v1/membership-plans/{id}/` | PATCH | Partially update plan | `membership_plan` | None | Any plan field | None | Updated object | 200, 400, 403, 404 | IsAdminUser / Staff |
| 5.6 | `/api/v1/membership-plans/{id}/` | DELETE | Delete plan | `membership_plan` | None | None | None | `{}` (204) | 204, 403, 404 | IsAdminUser / Staff |
| 5.7 | `/api/v1/membership-plans/{id}/features/` | GET | List features for a plan | `plan_features` | None | None | None | `{ "count": int, "results": [ { "feature_id": int, "feature_text": "str" } ] }` | 200, 401, 404 | IsAuthenticated |

---

## Module 6 — Plan Features

| # | Endpoint | Method | Purpose | Related Tables | Required Request Fields | Optional Request Fields | Query Params | Expected JSON Response | Status Codes | Auth / Permissions |
|---|----------|--------|---------|----------------|-------------------------|-------------------------|--------------|------------------------|--------------|-------------------|
| 6.1 | `/api/v1/plan-features/` | GET | List plan features | `plan_features` | None | None | `plan_id` | Paginated list | 200, 401 | IsAuthenticated |
| 6.2 | `/api/v1/plan-features/{id}/` | GET | Retrieve feature | `plan_features` | None | None | None | `{ "feature_id": int, "plan_id": int, "feature_text": "str" }` | 200, 401, 404 | IsAuthenticated |
| 6.3 | `/api/v1/plan-features/` | POST | Create feature | `plan_features` | `plan_id`, `feature_text` | None | None | Created object | 201, 400 | IsAdminUser / Staff |
| 6.4 | `/api/v1/plan-features/{id}/` | PUT | Fully update feature | `plan_features` | `plan_id`, `feature_text` | None | None | Updated object | 200, 400, 403, 404 | IsAdminUser / Staff |
| 6.5 | `/api/v1/plan-features/{id}/` | PATCH | Partially update feature | `plan_features` | None | `feature_text` | None | Updated object | 200, 400, 403, 404 | IsAdminUser / Staff |
| 6.6 | `/api/v1/plan-features/{id}/` | DELETE | Delete feature | `plan_features` | None | None | None | `{}` (204) | 204, 403, 404 | IsAdminUser / Staff |

---

## Module 7 — Member Memberships

| # | Endpoint | Method | Purpose | Related Tables | Required Request Fields | Optional Request Fields | Query Params | Expected JSON Response | Status Codes | Auth / Permissions |
|---|----------|--------|---------|----------------|-------------------------|-------------------------|--------------|------------------------|--------------|-------------------|
| 7.1 | `/api/v1/member-memberships/` | GET | List memberships | `member_membership`, `members`, `membership_plan` | None | None | `page`, `page_size`, `search`, `ordering`, `member_id`, `plan_id`, `mem_sub_status`, `paid_flag` | Paginated list | 200, 401, 403 | IsAuthenticated (Staff: all; Member: own) |
| 7.2 | `/api/v1/member-memberships/{id}/` | GET | Retrieve membership | `member_membership` | None | None | None | `{ "mem_sub_id": int, "member_id": int, "plan_id": int, "start_date": "date", "end_date": "date", "paid_flag": bool, "mem_sub_status": "str" }` | 200, 401, 403, 404 | IsAuthenticated |
| 7.3 | `/api/v1/member-memberships/` | POST | Create membership | `member_membership` | `member_id`, `plan_id`, `start_date`, `end_date` | `paid_flag`, `mem_sub_status` | None | Created object | 201, 400 | IsAdminUser / Staff |
| 7.4 | `/api/v1/member-memberships/{id}/` | PUT | Fully update membership | `member_membership` | `member_id`, `plan_id`, `start_date`, `end_date` | `paid_flag`, `mem_sub_status` | None | Updated object | 200, 400, 403, 404 | IsAdminUser / Staff |
| 7.5 | `/api/v1/member-memberships/{id}/` | PATCH | Partially update membership | `member_membership` | None | `paid_flag`, `mem_sub_status`, `end_date` | None | Updated object | 200, 400, 403, 404 | IsAdminUser / Staff |
| 7.6 | `/api/v1/member-memberships/{id}/` | DELETE | Delete membership | `member_membership` | None | None | None | `{}` (204) | 204, 403, 404 | IsAdminUser / Staff |
| 7.7 | `/api/v1/member-memberships/{id}/status/` | PATCH | Update membership status only | `member_membership` | None | `mem_sub_status`, `paid_flag` | None | `{ "mem_sub_id": int, "mem_sub_status": "str", "paid_flag": bool }` | 200, 400, 403, 404 | IsAdminUser / Staff |

---

## Module 8 — Equipment

| # | Endpoint | Method | Purpose | Related Tables | Required Request Fields | Optional Request Fields | Query Params | Expected JSON Response | Status Codes | Auth / Permissions |
|---|----------|--------|---------|----------------|-------------------------|-------------------------|--------------|------------------------|--------------|-------------------|
| 8.1 | `/api/v1/equipment/` | GET | List equipment | `equipment` | None | None | `page`, `page_size`, `search`, `ordering`, `type`, `status` | Paginated list | 200, 401 | IsAuthenticated |
| 8.2 | `/api/v1/equipment/{id}/` | GET | Retrieve equipment | `equipment` | None | None | None | `{ "equip_id": int, "equip_name": "str", "type": "str", "buy_date": "date", "service_date": "date\|null", "condition_note": "str\|null", "status": "str" }` | 200, 401, 404 | IsAuthenticated |
| 8.3 | `/api/v1/equipment/` | POST | Create equipment | `equipment` | `equip_name`, `type`, `buy_date` | `service_date`, `condition_note`, `status` | None | Created object | 201, 400 | IsAdminUser / Staff |
| 8.4 | `/api/v1/equipment/{id}/` | PUT | Fully update equipment | `equipment` | `equip_name`, `type`, `buy_date` | `service_date`, `condition_note`, `status` | None | Updated object | 200, 400, 403, 404 | IsAdminUser / Staff |
| 8.5 | `/api/v1/equipment/{id}/` | PATCH | Partially update equipment | `equipment` | None | Any equipment field | None | Updated object | 200, 400, 403, 404 | IsAdminUser / Staff |
| 8.6 | `/api/v1/equipment/{id}/` | DELETE | Delete equipment | `equipment` | None | None | None | `{}` (204) | 204, 403, 404 | IsAdminUser / Staff |
| 8.7 | `/api/v1/equipment/{id}/status/` | PATCH | Update equipment status only | `equipment` | None | `status`, `condition_note`, `service_date` | None | `{ "equip_id": int, "status": "str" }` | 200, 400, 403, 404 | IsAdminUser / Staff |
| 8.8 | `/api/v1/equipment/service-due/` | GET | List equipment due for service | `equipment` | None | None | `service_date_before` | `{ "count": int, "results": [ {...} ] }` | 200, 401 | IsAuthenticated |

---

## Module 9 — Workout Plans

| # | Endpoint | Method | Purpose | Related Tables | Required Request Fields | Optional Request Fields | Query Params | Expected JSON Response | Status Codes | Auth / Permissions |
|---|----------|--------|---------|----------------|-------------------------|-------------------------|--------------|------------------------|--------------|-------------------|
| 9.1 | `/api/v1/workout-plans/` | GET | List workout plans | `workout_plans`, `trainers` | None | None | `page`, `page_size`, `search`, `ordering`, `trainer_id`, `status`, `goal`, `level` | Paginated list | 200, 401 | IsAuthenticated |
| 9.2 | `/api/v1/workout-plans/{id}/` | GET | Retrieve workout plan | `workout_plans` | None | None | None | `{ "wplan_id": int, "trainer_id": int, "title": "str", "goal": "str", "level": "str", "status": "str" }` | 200, 401, 404 | IsAuthenticated |
| 9.3 | `/api/v1/workout-plans/` | POST | Create workout plan | `workout_plans` | `trainer_id`, `title`, `goal`, `level` | `status` | None | Created object | 201, 400 | IsAuthenticated (Trainer: own) |
| 9.4 | `/api/v1/workout-plans/{id}/` | PUT | Fully update workout plan | `workout_plans` | `trainer_id`, `title`, `goal`, `level` | `status` | None | Updated object | 200, 400, 403, 404 | IsAuthenticated (Trainer: own) |
| 9.5 | `/api/v1/workout-plans/{id}/` | PATCH | Partially update workout plan | `workout_plans` | None | `title`, `goal`, `level`, `status` | None | Updated object | 200, 400, 403, 404 | IsAuthenticated (Trainer: own) |
| 9.6 | `/api/v1/workout-plans/{id}/` | DELETE | Delete workout plan | `workout_plans` | None | None | None | `{}` (204) | 204, 403, 404 | IsAuthenticated (Trainer: own) |

---

## Module 10 — Workout Plan Exercises

| # | Endpoint | Method | Purpose | Related Tables | Required Request Fields | Optional Request Fields | Query Params | Expected JSON Response | Status Codes | Auth / Permissions |
|---|----------|--------|---------|----------------|-------------------------|-------------------------|--------------|------------------------|--------------|-------------------|
| 10.1 | `/api/v1/workout-plan-exercises/` | GET | List exercises | `workout_plan_exercises` | None | None | `wplan_id` | Paginated list | 200, 401 | IsAuthenticated |
| 10.2 | `/api/v1/workout-plan-exercises/{id}/` | GET | Retrieve exercise | `workout_plan_exercises` | None | None | None | `{ "exercise_id": int, "wplan_id": int, "exercise_name": "str", "sets_reps": "str" }` | 200, 401, 404 | IsAuthenticated |
| 10.3 | `/api/v1/workout-plan-exercises/` | POST | Create exercise | `workout_plan_exercises` | `wplan_id`, `exercise_name`, `sets_reps` | None | None | Created object | 201, 400 | IsAuthenticated (Trainer: own plan) |
| 10.4 | `/api/v1/workout-plan-exercises/{id}/` | PUT | Fully update exercise | `workout_plan_exercises` | `wplan_id`, `exercise_name`, `sets_reps` | None | None | Updated object | 200, 400, 403, 404 | IsAuthenticated (Trainer: own plan) |
| 10.5 | `/api/v1/workout-plan-exercises/{id}/` | PATCH | Partially update exercise | `workout_plan_exercises` | None | `exercise_name`, `sets_reps` | None | Updated object | 200, 400, 403, 404 | IsAuthenticated (Trainer: own plan) |
| 10.6 | `/api/v1/workout-plan-exercises/{id}/` | DELETE | Delete exercise | `workout_plan_exercises` | None | None | None | `{}` (204) | 204, 403, 404 | IsAuthenticated (Trainer: own plan) |
| 10.7 | `/api/v1/workout-plans/{id}/exercises/` | GET | List exercises for a workout plan | `workout_plan_exercises` | None | None | None | `{ "count": int, "results": [ {...} ] }` | 200, 401, 404 | IsAuthenticated |

---

## Module 11 — Diet Plans

| # | Endpoint | Method | Purpose | Related Tables | Required Request Fields | Optional Request Fields | Query Params | Expected JSON Response | Status Codes | Auth / Permissions |
|---|----------|--------|---------|----------------|-------------------------|-------------------------|--------------|------------------------|--------------|-------------------|
| 11.1 | `/api/v1/dietplans/` | GET | List diet plans | `dietplans`, `trainers` | None | None | `page`, `page_size`, `search`, `ordering`, `trainer_id`, `status` | Paginated list | 200, 401 | IsAuthenticated |
| 11.2 | `/api/v1/dietplans/{id}/` | GET | Retrieve diet plan | `dietplans` | None | None | None | `{ "dplan_id": int, "trainer_id": int, "plan_name": "str", "calories": int, "protein": int, "status": "str" }` | 200, 401, 404 | IsAuthenticated |
| 11.3 | `/api/v1/dietplans/` | POST | Create diet plan | `dietplans` | `trainer_id`, `plan_name`, `calories`, `protein` | `status` | None | Created object | 201, 400 | IsAuthenticated (Nutritionist/Trainer) |
| 11.4 | `/api/v1/dietplans/{id}/` | PUT | Fully update diet plan | `dietplans` | `trainer_id`, `plan_name`, `calories`, `protein` | `status` | None | Updated object | 200, 400, 403, 404 | IsAuthenticated (owner) |
| 11.5 | `/api/v1/dietplans/{id}/` | PATCH | Partially update diet plan | `dietplans` | None | `plan_name`, `calories`, `protein`, `status` | None | Updated object | 200, 400, 403, 404 | IsAuthenticated (owner) |
| 11.6 | `/api/v1/dietplans/{id}/` | DELETE | Delete diet plan | `dietplans` | None | None | None | `{}` (204) | 204, 403, 404 | IsAuthenticated (owner) |
| 11.7 | `/api/v1/trainers/{id}/diet-plans/` | GET | List diet plans by trainer | `dietplans` | None | None | `status` | `{ "count": int, "results": [ {...} ] }` | 200, 401, 404 | IsAuthenticated |

---

## Module 12 — Diet Plan Meals

| # | Endpoint | Method | Purpose | Related Tables | Required Request Fields | Optional Request Fields | Query Params | Expected JSON Response | Status Codes | Auth / Permissions |
|---|----------|--------|---------|----------------|-------------------------|-------------------------|--------------|------------------------|--------------|-------------------|
| 12.1 | `/api/v1/dietplan-meals/` | GET | List meals | `dietplan_meals` | None | None | `dplan_id` | Paginated list | 200, 401 | IsAuthenticated |
| 12.2 | `/api/v1/dietplan-meals/{id}/` | GET | Retrieve meal | `dietplan_meals` | None | None | None | `{ "meal_id": int, "dplan_id": int, "meal_type": "str", "food_item": "str" }` | 200, 401, 404 | IsAuthenticated |
| 12.3 | `/api/v1/dietplan-meals/` | POST | Create meal | `dietplan_meals` | `dplan_id`, `meal_type`, `food_item` | None | None | Created object | 201, 400 | IsAuthenticated (owner) |
| 12.4 | `/api/v1/dietplan-meals/{id}/` | PUT | Fully update meal | `dietplan_meals` | `dplan_id`, `meal_type`, `food_item` | None | None | Updated object | 200, 400, 403, 404 | IsAuthenticated (owner) |
| 12.5 | `/api/v1/dietplan-meals/{id}/` | PATCH | Partially update meal | `dietplan_meals` | None | `meal_type`, `food_item` | None | Updated object | 200, 400, 403, 404 | IsAuthenticated (owner) |
| 12.6 | `/api/v1/dietplan-meals/{id}/` | DELETE | Delete meal | `dietplan_meals` | None | None | None | `{}` (204) | 204, 403, 404 | IsAuthenticated (owner) |
| 12.7 | `/api/v1/dietplans/{id}/meals/` | GET | List meals for a diet plan | `dietplan_meals` | None | None | None | `{ "count": int, "results": [ {...} ] }` | 200, 401, 404 | IsAuthenticated |

---

## Module 13 — Member Diets

| # | Endpoint | Method | Purpose | Related Tables | Required Request Fields | Optional Request Fields | Query Params | Expected JSON Response | Status Codes | Auth / Permissions |
|---|----------|--------|---------|----------------|-------------------------|-------------------------|--------------|------------------------|--------------|-------------------|
| 13.1 | `/api/v1/members-diets/` | GET | List diet assignments | `members_diets`, `members`, `dietplans`, `trainers` | None | None | `page`, `page_size`, `search`, `ordering`, `member_id`, `dplan_id`, `trainer_id`, `status` | Paginated list | 200, 401, 403 | IsAuthenticated (Staff/Nutritionist: all; Member: own) |
| 13.2 | `/api/v1/members-diets/{id}/` | GET | Retrieve assignment | `members_diets` | None | None | None | `{ "mem_diet_id": int, "member_id": int, "dplan_id": int, "trainer_id": int, "start_date": "date", "end_date": "date", "status": "str" }` | 200, 401, 403, 404 | IsAuthenticated |
| 13.3 | `/api/v1/members-diets/` | POST | Assign diet to member | `members_diets` | `member_id`, `dplan_id`, `trainer_id`, `start_date`, `end_date` | `status` | None | Created object | 201, 400 | IsAuthenticated (Nutritionist/Staff) |
| 13.4 | `/api/v1/members-diets/{id}/` | PUT | Fully update assignment | `members_diets` | `member_id`, `dplan_id`, `trainer_id`, `start_date`, `end_date` | `status` | None | Updated object | 200, 400, 403, 404 | IsAuthenticated (Nutritionist/Staff) |
| 13.5 | `/api/v1/members-diets/{id}/` | PATCH | Partially update assignment | `members_diets` | None | `start_date`, `end_date`, `status` | None | Updated object | 200, 400, 403, 404 | IsAuthenticated (Nutritionist/Staff) |
| 13.6 | `/api/v1/members-diets/{id}/` | DELETE | Delete assignment | `members_diets` | None | None | None | `{}` (204) | 204, 403, 404 | IsAuthenticated (Nutritionist/Staff) |
| 13.7 | `/api/v1/members-diets/{id}/status/` | PATCH | Update assignment status only | `members_diets` | None | `status` | None | `{ "mem_diet_id": int, "status": "str" }` | 200, 400, 403, 404 | IsAuthenticated (Nutritionist/Staff) |
| 13.8 | `/api/v1/members/{id}/diets/` | GET | List diets assigned to a member | `members_diets`, `dietplans` | None | None | `status` | `{ "count": int, "results": [ {...} ] }` | 200, 401, 403, 404 | IsAuthenticated (own or staff/nutritionist) |

---

## Module 14 — Member Workouts

| # | Endpoint | Method | Purpose | Related Tables | Required Request Fields | Optional Request Fields | Query Params | Expected JSON Response | Status Codes | Auth / Permissions |
|---|----------|--------|---------|----------------|-------------------------|-------------------------|--------------|------------------------|--------------|-------------------|
| 14.1 | `/api/v1/member-workouts/` | GET | List workout assignments | `member_workouts`, `members`, `workout_plans`, `trainers` | None | None | `page`, `page_size`, `search`, `ordering`, `member_id`, `wplan_id`, `trainer_id`, `status` | Paginated list | 200, 401, 403 | IsAuthenticated (Staff/Trainer: all; Member: own) |
| 14.2 | `/api/v1/member-workouts/{id}/` | GET | Retrieve assignment | `member_workouts` | None | None | None | `{ "mem_work_id": int, "member_id": int, "wplan_id": int, "trainer_id": int, "start_date": "date", "end_date": "date", "status": "str" }` | 200, 401, 403, 404 | IsAuthenticated |
| 14.3 | `/api/v1/member-workouts/` | POST | Assign workout to member | `member_workouts` | `member_id`, `wplan_id`, `trainer_id`, `start_date`, `end_date` | `status` | None | Created object | 201, 400 | IsAuthenticated (Trainer/Staff) |
| 14.4 | `/api/v1/member-workouts/{id}/` | PUT | Fully update assignment | `member_workouts` | `member_id`, `wplan_id`, `trainer_id`, `start_date`, `end_date` | `status` | None | Updated object | 200, 400, 403, 404 | IsAuthenticated (Trainer/Staff) |
| 14.5 | `/api/v1/member-workouts/{id}/` | PATCH | Partially update assignment | `member_workouts` | None | `start_date`, `end_date`, `status` | None | Updated object | 200, 400, 403, 404 | IsAuthenticated (Trainer/Staff) |
| 14.6 | `/api/v1/member-workouts/{id}/` | DELETE | Delete assignment | `member_workouts` | None | None | None | `{}` (204) | 204, 403, 404 | IsAuthenticated (Trainer/Staff) |
| 14.7 | `/api/v1/member-workouts/{id}/complete/` | PATCH | Mark workout assignment complete/active | `member_workouts` | None | `status` | None | `{ "mem_work_id": int, "status": "str" }` | 200, 400, 403, 404 | IsAuthenticated (Member own / Trainer) |
| 14.8 | `/api/v1/members/{id}/workouts/` | GET | List workouts for a member | `member_workouts`, `workout_plans` | None | None | `status` | `{ "count": int, "results": [ {...} ] }` | 200, 401, 403, 404 | IsAuthenticated (own or staff/trainer) |

---

## Module 15 — Trainer Schedule

| # | Endpoint | Method | Purpose | Related Tables | Required Request Fields | Optional Request Fields | Query Params | Expected JSON Response | Status Codes | Auth / Permissions |
|---|----------|--------|---------|----------------|-------------------------|-------------------------|--------------|------------------------|--------------|-------------------|
| 15.1 | `/api/v1/trainer-schedules/` | GET | List schedules | `trainer_schedule`, `trainers` | None | None | `page`, `page_size`, `search`, `ordering`, `trainer_id`, `work_day`, `status` | Paginated list | 200, 401 | IsAuthenticated |
| 15.2 | `/api/v1/trainer-schedules/{id}/` | GET | Retrieve schedule | `trainer_schedule` | None | None | None | `{ "schedule_id": int, "trainer_id": int, "work_day": "str", "shift_start": "time", "shift_end": "time", "floor_area": "str", "status": "str" }` | 200, 401, 404 | IsAuthenticated |
| 15.3 | `/api/v1/trainer-schedules/` | POST | Create schedule | `trainer_schedule` | `trainer_id`, `work_day`, `shift_start`, `shift_end`, `floor_area` | `status` | None | Created object | 201, 400 | IsAdminUser / Staff |
| 15.4 | `/api/v1/trainer-schedules/{id}/` | PUT | Fully update schedule | `trainer_schedule` | `trainer_id`, `work_day`, `shift_start`, `shift_end`, `floor_area` | `status` | None | Updated object | 200, 400, 403, 404 | IsAdminUser / Staff |
| 15.5 | `/api/v1/trainer-schedules/{id}/` | PATCH | Partially update schedule | `trainer_schedule` | None | `shift_start`, `shift_end`, `floor_area`, `status` | None | Updated object | 200, 400, 403, 404 | IsAdminUser / Staff |
| 15.6 | `/api/v1/trainer-schedules/{id}/` | DELETE | Delete schedule | `trainer_schedule` | None | None | None | `{}` (204) | 204, 403, 404 | IsAdminUser / Staff |
| 15.7 | `/api/v1/trainer-schedules/{id}/complete/` | PATCH | Mark coaching session completed/active | `trainer_schedule` | None | `status` | None | `{ "schedule_id": int, "status": "str" }` | 200, 400, 403, 404 | IsAuthenticated (Trainer own / Staff) |
| 15.8 | `/api/v1/trainers/{id}/schedule/` | GET | List schedule for a trainer | `trainer_schedule` | None | None | `work_day`, `status` | `{ "count": int, "results": [ {...} ] }` | 200, 401, 403, 404 | IsAuthenticated |

---

## Module 16 — Events

| # | Endpoint | Method | Purpose | Related Tables | Required Request Fields | Optional Request Fields | Query Params | Expected JSON Response | Status Codes | Auth / Permissions |
|---|----------|--------|---------|----------------|-------------------------|-------------------------|--------------|------------------------|--------------|-------------------|
| 16.1 | `/api/v1/events/` | GET | List events | `events`, `trainers` | None | None | `page`, `page_size`, `search`, `ordering`, `trainer_id`, `status`, `event_date` | Paginated list | 200, 401 | IsAuthenticated |
| 16.2 | `/api/v1/events/{id}/` | GET | Retrieve event | `events` | None | None | None | `{ "event_id": int, "trainer_id": int, "title": "str", "event_date": "date", "max_people": int, "fee": "str", "status": "str" }` | 200, 401, 404 | IsAuthenticated |
| 16.3 | `/api/v1/events/` | POST | Create event | `events` | `trainer_id`, `title`, `event_date`, `max_people` | `fee`, `status` | None | Created object | 201, 400 | IsAuthenticated (Trainer/Staff) |
| 16.4 | `/api/v1/events/{id}/` | PUT | Fully update event | `events` | `trainer_id`, `title`, `event_date`, `max_people` | `fee`, `status` | None | Updated object | 200, 400, 403, 404 | IsAuthenticated (owner/Staff) |
| 16.5 | `/api/v1/events/{id}/` | PATCH | Partially update event | `events` | None | `title`, `event_date`, `max_people`, `fee`, `status` | None | Updated object | 200, 400, 403, 404 | IsAuthenticated (owner/Staff) |
| 16.6 | `/api/v1/events/{id}/` | DELETE | Delete event | `events` | None | None | None | `{}` (204) | 204, 403, 404 | IsAuthenticated (owner/Staff) |
| 16.7 | `/api/v1/events/{id}/fee/` | PATCH | Update event fee only | `events` | None | `fee` | None | `{ "event_id": int, "fee": "str" }` | 200, 400, 403, 404 | IsAdminUser / Staff |
| 16.8 | `/api/v1/events/{id}/registrations/` | GET | List registrations for an event | `event_registrations` | None | None | `member_id`, `status` | `{ "count": int, "results": [ {...} ] }` | 200, 401, 404 | IsAuthenticated |
| 16.9 | `/api/v1/events/{id}/register/` | POST | Register member for event | `event_registrations` | `member_id` | None | None | `{ "reg_id": int, "event_id": int, "member_id": int, "reg_date": "datetime", "status": "str" }` | 201, 400, 403, 404, 409 | IsAuthenticated (Member) |
| 16.10 | `/api/v1/events/{id}/register/` | DELETE | Cancel event registration | `event_registrations` | `member_id` | None | None | `{ "detail": "str" }` | 204, 403, 404 | IsAuthenticated (Member own) |

---

## Module 17 — Event Registrations

| # | Endpoint | Method | Purpose | Related Tables | Required Request Fields | Optional Request Fields | Query Params | Expected JSON Response | Status Codes | Auth / Permissions |
|---|----------|--------|---------|----------------|-------------------------|-------------------------|--------------|------------------------|--------------|-------------------|
| 17.1 | `/api/v1/event-registrations/` | GET | List all registrations | `event_registrations` | None | None | `event_id`, `member_id`, `status` | Paginated list | 200, 401, 403 | IsAuthenticated (Staff: all; Member: own) |
| 17.2 | `/api/v1/event-registrations/{id}/` | GET | Retrieve registration | `event_registrations` | None | None | None | `{ "reg_id": int, "event_id": int, "member_id": int, "reg_date": "datetime", "status": "str" }` | 200, 401, 403, 404 | IsAuthenticated |
| 17.3 | `/api/v1/event-registrations/` | POST | Create registration | `event_registrations` | `event_id`, `member_id` | `status` | None | Created object | 201, 400 | IsAuthenticated |
| 17.4 | `/api/v1/event-registrations/{id}/` | DELETE | Delete/cancel registration | `event_registrations` | None | None | None | `{}` (204) | 204, 403, 404 | IsAuthenticated (owner/Staff) |

> **Note:** `event_registrations` is referenced by the frontend (`MemberActivities` component, mock data) but is NOT defined in the supplied database schema. See API_GAP_REPORT.md.

---

## Module 18 — Payments

| # | Endpoint | Method | Purpose | Related Tables | Required Request Fields | Optional Request Fields | Query Params | Expected JSON Response | Status Codes | Auth / Permissions |
|---|----------|--------|---------|----------------|-------------------------|-------------------------|--------------|------------------------|--------------|-------------------|
| 18.1 | `/api/v1/payments/` | GET | List payments | `payment`, `member_membership` | None | None | `page`, `page_size`, `search`, `ordering`, `mem_sub_id`, `member_id`, `status`, `pay_mode`, `pay_date` | Paginated list | 200, 401, 403 | IsAuthenticated (Staff: all; Member: own) |
| 18.2 | `/api/v1/payments/{id}/` | GET | Retrieve payment | `payment` | None | None | None | `{ "payment_id": int, "mem_sub_id": int, "amount": "str", "pay_mode": "str", "pay_date": "datetime", "status": "str" }` | 200, 401, 403, 404 | IsAuthenticated |
| 18.3 | `/api/v1/payments/` | POST | Record a payment | `payment` | `mem_sub_id`, `amount`, `pay_mode` | `pay_date`, `status` | None | Created object | 201, 400 | IsAuthenticated (Staff) |
| 18.4 | `/api/v1/payments/{id}/` | PUT | Fully update payment | `payment` | `mem_sub_id`, `amount`, `pay_mode` | `pay_date`, `status` | None | Updated object | 200, 400, 403, 404 | IsAuthenticated (Staff) |
| 18.5 | `/api/v1/payments/{id}/` | PATCH | Partially update payment | `payment` | None | `amount`, `pay_mode`, `status` | None | Updated object | 200, 400, 403, 404 | IsAuthenticated (Staff) |
| 18.6 | `/api/v1/payments/{id}/` | DELETE | Delete payment | `payment` | None | None | None | `{}` (204) | 204, 403, 404 | IsAuthenticated (Staff) |
| 18.7 | `/api/v1/member-memberships/{id}/payments/` | GET | List payments for a membership | `payment` | None | None | `status` | `{ "count": int, "results": [ {...} ] }` | 200, 401, 403, 404 | IsAuthenticated |
| 18.8 | `/api/v1/payments/revenue-summary/` | GET | Revenue aggregation for dashboard | `payment` | None | None | `start_date`, `end_date`, `group_by` (day\|week\|month) | `{ "total": "str", "period": [ { "date": "str", "amount": "str" } ] }` | 200, 401 | IsAuthenticated (Staff) |

---

## Module 19 — Attendance

| # | Endpoint | Method | Purpose | Related Tables | Required Request Fields | Optional Request Fields | Query Params | Expected JSON Response | Status Codes | Auth / Permissions |
|---|----------|--------|---------|----------------|-------------------------|-------------------------|--------------|------------------------|--------------|-------------------|
| 19.1 | `/api/v1/attendance/` | GET | List attendance logs | `attendance`, `member_membership` | None | None | `page`, `page_size`, `search`, `ordering`, `mem_sub_id`, `member_id`, `visit_date`, `status` | Paginated list | 200, 401, 403 | IsAuthenticated (Staff: all; Member: own) |
| 19.2 | `/api/v1/attendance/{id}/` | GET | Retrieve attendance record | `attendance` | None | None | None | `{ "att_id": int, "mem_sub_id": int, "visit_date": "date", "in_time": "time", "out_time": "time\|null", "status": "str" }` | 200, 401, 403, 404 | IsAuthenticated |
| 19.3 | `/api/v1/attendance/` | POST | Check in a member | `attendance` | `mem_sub_id`, `visit_date`, `in_time` | `out_time`, `status` | None | Created object | 201, 400 | IsAuthenticated (Staff / Member own) |
| 19.4 | `/api/v1/attendance/{id}/` | PUT | Fully update attendance | `attendance` | `mem_sub_id`, `visit_date`, `in_time` | `out_time`, `status` | None | Updated object | 200, 400, 403, 404 | IsAuthenticated (Staff) |
| 19.5 | `/api/v1/attendance/{id}/` | PATCH | Partially update attendance | `attendance` | None | `out_time`, `status` | None | Updated object | 200, 400, 403, 404 | IsAuthenticated (Staff) |
| 19.6 | `/api/v1/attendance/{id}/` | DELETE | Delete attendance record | `attendance` | None | None | None | `{}` (204) | 204, 403, 404 | IsAuthenticated (Staff) |
| 19.7 | `/api/v1/attendance/check-in/` | POST | Quick gate check-in by member | `attendance`, `member_membership` | `member_id` | None | None | `{ "att_id": int, "mem_sub_id": int, "visit_date": "date", "in_time": "time", "status": "str" }` | 201, 400, 403 | IsAuthenticated (Staff / Member) |
| 19.8 | `/api/v1/attendance/{id}/check-out/` | PATCH | Check out (set out_time) | `attendance` | None | `out_time` | None | `{ "att_id": int, "out_time": "time", "status": "str" }` | 200, 400, 403, 404 | IsAuthenticated (Staff / Member own) |
| 19.9 | `/api/v1/attendance/today/` | GET | Today's check-ins | `attendance` | None | None | `date` | `{ "count": int, "results": [ {...} ] }` | 200, 401 | IsAuthenticated (Staff) |
| 19.10 | `/api/v1/members/{id}/attendance/` | GET | Attendance for a member | `attendance`, `member_membership` | None | None | `visit_date`, `status` | `{ "count": int, "results": [ {...} ] }` | 200, 401, 403, 404 | IsAuthenticated (own or staff) |

---

## Module 20 — Activities

| # | Endpoint | Method | Purpose | Related Tables | Required Request Fields | Optional Request Fields | Query Params | Expected JSON Response | Status Codes | Auth / Permissions |
|---|----------|--------|---------|----------------|-------------------------|-------------------------|--------------|------------------------|--------------|-------------------|
| 20.1 | `/api/v1/activities/` | GET | List activities | `activities`, `members`, `trainers` | None | None | `page`, `page_size`, `search`, `ordering`, `member_id`, `trainer_id`, `activity_type`, `activity_date`, `status` | Paginated list | 200, 401, 403 | IsAuthenticated |
| 20.2 | `/api/v1/activities/{id}/` | GET | Retrieve activity | `activities` | None | None | None | `{ "activity_id": int, "member_id": int, "trainer_id": int, "activity_type": "str", "activity_date": "date", "remarks": "str\|null", "status": "str" }` | 200, 401, 403, 404 | IsAuthenticated |
| 20.3 | `/api/v1/activities/` | POST | Log an activity | `activities` | `member_id`, `trainer_id`, `activity_type`, `activity_date` | `remarks`, `status` | None | Created object | 201, 400 | IsAuthenticated (Trainer/Nutritionist/Staff) |
| 20.4 | `/api/v1/activities/{id}/` | PUT | Fully update activity | `activities` | `member_id`, `trainer_id`, `activity_type`, `activity_date` | `remarks`, `status` | None | Updated object | 200, 400, 403, 404 | IsAuthenticated (owner/Staff) |
| 20.5 | `/api/v1/activities/{id}/` | PATCH | Partially update activity | `activities` | None | `remarks`, `status` | None | Updated object | 200, 400, 403, 404 | IsAuthenticated (owner/Staff) |
| 20.6 | `/api/v1/activities/{id}/` | DELETE | Delete activity | `activities` | None | None | None | `{}` (204) | 204, 403, 404 | IsAuthenticated (Staff) |
| 20.7 | `/api/v1/activities/{id}/complete/` | PATCH | Mark activity completed | `activities` | None | `status` | None | `{ "activity_id": int, "status": "str" }` | 200, 400, 403, 404 | IsAuthenticated (owner/Staff) |
| 20.8 | `/api/v1/members/{id}/activities/` | GET | Activities for a member | `activities` | None | None | `activity_type`, `activity_date` | `{ "count": int, "results": [ {...} ] }` | 200, 401, 403, 404 | IsAuthenticated (own or staff/trainer) |
| 20.9 | `/api/v1/trainers/{id}/activities/` | GET | Activities by a trainer | `activities` | None | None | `activity_type`, `activity_date` | `{ "count": int, "results": [ {...} ] }` | 200, 401, 403, 404 | IsAuthenticated (own or staff) |

---

## Module 21 — Member Log (Internal Audit)

| # | Endpoint | Method | Purpose | Related Tables | Required Request Fields | Optional Request Fields | Query Params | Expected JSON Response | Status Codes | Auth / Permissions |
|---|----------|--------|---------|----------------|-------------------------|-------------------------|--------------|------------------------|--------------|-------------------|
| 21.1 | `/api/v1/member-logs/` | GET | List audit log entries | `member_log` | None | None | `page`, `page_size`, `member_id`, `action_type`, `logged_at` | Paginated list | 200, 401, 403 | IsAuthenticated (Staff only) |
| 21.2 | `/api/v1/member-logs/{id}/` | GET | Retrieve audit log entry | `member_log` | None | None | None | `{ "log_id": int, "member_id": int, "action_type": "str", "logged_at": "datetime" }` | 200, 401, 403, 404 | IsAuthenticated (Staff only) |

> `member_log` is an internal, trigger-populated audit table. POST/PUT/PATCH/DELETE are intentionally NOT exposed publicly. Read-only access for staff.

---

## Module 22 — Dashboard / Statistics (Custom)

| # | Endpoint | Method | Purpose | Related Tables | Required Request Fields | Optional Request Fields | Query Params | Expected JSON Response | Status Codes | Auth / Permissions |
|---|----------|--------|---------|----------------|-------------------------|-------------------------|--------------|------------------------|--------------|-------------------|
| 22.1 | `/api/v1/dashboard/stats/` | GET | Staff KPI aggregates | `members`, `payment`, `attendance`, `equipment` | None | None | `period` (day\|week\|month) | `{ "active_members": int, "monthly_revenue": "str", "todays_checkins": int, "equipment_health_pct": int }` | 200, 401 | IsAuthenticated (Staff) |
| 22.2 | `/api/v1/dashboard/weekly-chart/` | GET | Weekly check-ins + revenue | `payment`, `attendance` | None | None | `start_date`, `end_date` | `{ "days": [ { "day": "str", "checkins": int, "revenue": "str" } ] }` | 200, 401 | IsAuthenticated (Staff) |
| 22.3 | `/api/v1/dashboard/plan-distribution/` | GET | Membership plan distribution | `member_membership`, `membership_plan` | None | None | None | `{ "plans": [ { "plan_id": int, "plan_name": "str", "count": int, "pct": int } ] }` | 200, 401 | IsAuthenticated (Staff) |
| 22.4 | `/api/v1/dashboard/peak-traffic/` | GET | Hourly traffic + trainer utilization | `attendance`, `trainers`, `trainer_specializations` | None | None | `date` | `{ "hourly_checkins": [ { "hour": "str", "count": int } ], "trainers": [ { "trainer_id": int, "trainer_name": "str", "utilization_pct": int } ] }` | 200, 401 | IsAuthenticated (Staff) |
| 22.5 | `/api/v1/trainer/dashboard/stats/` | GET | Trainer KPI aggregates | `members`, `member_workouts`, `attendance`, `equipment` | None | None | `trainer_id` | `{ "assigned_athletes": int, "sessions_today": int, "avg_adherence_pct": int, "equipment_readiness_pct": int }` | 200, 401 | IsAuthenticated (Trainer) |
| 22.6 | `/api/v1/trainer/athletes/` | GET | Trainer athlete roster | `members`, `member_workouts`, `workout_plans`, `attendance` | None | None | `trainer_id` | `{ "count": int, "results": [ { "member_id": int, "full_name": "str", "wplan_id": int, "plan_title": "str", "goal": "str", "level": "str", "streak": int } ] }` | 200, 401 | IsAuthenticated (Trainer) |
| 22.7 | `/api/v1/nutritionist/dashboard/stats/` | GET | Nutritionist KPI aggregates | `members_diets`, `dietplans` | None | None | `trainer_id` | `{ "active_diet_clients": int, "avg_macro_compliance_pct": int, "indian_meal_plans": int, "consultations_today": int }` | 200, 401 | IsAuthenticated (Nutritionist) |
| 22.8 | `/api/v1/nutritionist/compliance/` | GET | Client macro compliance | `members_diets`, `dietplans` | None | None | `trainer_id` | `{ "count": int, "results": [ { "member_id": int, "full_name": "str", "plan_name": "str", "kcal_adherence_pct": int, "protein_adherence_pct": int } ] }` | 200, 401 | IsAuthenticated (Nutritionist) |

---

## Module 23 — Member Portal (Self-Service Custom)

| # | Endpoint | Method | Purpose | Related Tables | Required Request Fields | Optional Request Fields | Query Params | Expected JSON Response | Status Codes | Auth / Permissions |
|---|----------|--------|---------|----------------|-------------------------|-------------------------|--------------|------------------------|--------------|-------------------|
| 23.1 | `/api/v1/auth/profile/` | GET | Current member profile | `members` | None | None | None | Member object | 200, 401 | IsAuthenticated (Member own) |
| 23.2 | `/api/v1/members/{id}/memberships/` | GET | My membership | `member_membership`, `membership_plan` | None | None | None | `{ "count": int, "results": [ {...} ] }` | 200, 401 | IsAuthenticated (Member own) |
| 23.3 | `/api/v1/members/{id}/workouts/` | GET | My workout assignments | `member_workouts`, `workout_plans` | None | None | `status` | `{ "count": int, "results": [ {...} ] }` | 200, 401 | IsAuthenticated (Member own) |
| 23.4 | `/api/v1/members/{id}/diets/` | GET | My diet assignments | `members_diets`, `dietplans` | None | None | `status` | `{ "count": int, "results": [ {...} ] }` | 200, 401 | IsAuthenticated (Member own) |
| 23.5 | `/api/v1/members/{id}/attendance/` | GET | My attendance | `attendance` | None | None | `visit_date`, `status` | `{ "count": int, "results": [ {...} ] }` | 200, 401 | IsAuthenticated (Member own) |
| 23.6 | `/api/v1/members/{id}/payments/` | GET | My invoice history | `payment` | None | None | `pay_date`, `status` | `{ "count": int, "results": [ {...} ] }` | 200, 401 | IsAuthenticated (Member own) |
| 23.7 | `/api/v1/members/{id}/qr-pass/` | GET | QR gate pass | `members`, `member_membership`, `membership_plan` | None | None | None | QR pass payload | 200, 401 | IsAuthenticated (Member own) |
| 23.8 | `/api/v1/events/` | GET | Browse events (with registration status) | `events`, `event_registrations` | None | None | `status`, `event_date` | `{ "count": int, "results": [ { ..., "is_registered": bool } ] }` | 200, 401 | IsAuthenticated (Member) |
| 23.9 | `/api/v1/events/{id}/register/` | POST | Join event | `event_registrations` | `member_id` | None | None | Registration object | 201, 400, 409 | IsAuthenticated (Member) |
| 23.10 | `/api/v1/events/{id}/register/` | DELETE | Unregister from event | `event_registrations` | `member_id` | None | None | `{ "detail": "str" }` | 204, 403, 404 | IsAuthenticated (Member own) |

---

## Totals

| Category | Count |
|----------|-------|
| Authentication endpoints | 6 |
| Standard CRUD resources (20 tables) | ~110 endpoints |
| Custom relationship endpoints | ~25 endpoints |
| Custom business/dashboard endpoints | ~20 endpoints |
| **Total proposed endpoints** | **~156** |

All endpoints follow Django REST Framework conventions: versioned URL path, kebab-case plural resources, standard HTTP methods, standard status codes, paginated list responses, and query-parameter filtering/search/ordering.
