# AUTHENTICATION_SETUP.md

Google OAuth 2.0, Django REST Framework JWT authentication, and MySQL database integration for the GymOS backend.

## 1. Authentication flow implemented

1. Frontend (React + Vite) renders the Google Identity Services "Sign In with Google" button.
2. User signs in with Google; Google returns a signed ID token (credential).
3. Frontend POSTs the ID token to `POST /api/v1/auth/google/`.
4. Django verifies the ID token with `google-auth` (`id_token.verify_oauth2_token`):
   - cryptographic signature
   - issuer (`accounts.google.com` or `https://accounts.google.com`)
   - audience == `GOOGLE_CLIENT_ID`
   - expiry (`exp`) and issued-at (`iat`)
   - `email_verified == True`
5. Backend looks up the Google account by its stable `sub` identifier:
   - if it exists, authenticates that Django user and resolves their role
   - if not, creates a new Django user (unusable password) and a `GoogleAuthAccount` record, defaulting new self-registered users to `member` unless the Google email matches an existing `trainers.email_id` record (then `trainer`)
6. Backend issues JWT access + refresh tokens (`djangorestframework-simplejwt`) with rotation and blacklisting.
7. Frontend stores the access token in memory and sends `Authorization: Bearer ACCESS_TOKEN` on subsequent requests.

Google's raw ID token is never stored as a long-term credential. The application's JWT tokens are used for authentication after login.

## 2. Google Cloud Console setup

- Create/select a Google Cloud project at https://console.cloud.google.com/.
- Enable the Google Identity Services API.
- Configure the OAuth consent screen (app name, support email, developer contact).
- While in Testing publishing status, add test user emails.
- Go to APIs & Services > Credentials > Create Credentials > OAuth client ID > Web application.
- Add **Authorized JavaScript origins**:
  - Development: `http://localhost:5173`, `http://127.0.0.1:5173`
  - Production: your production frontend domain (e.g. `https://your-domain.com`)
- Authorized redirect URIs are **not required** for this ID-token flow.
- Copy the Client ID into `.env` as `GOOGLE_CLIENT_ID`.
- `GOOGLE_CLIENT_SECRET` is not required for this flow.

See `AUTH.md` for a beginner-friendly step-by-step guide.

## 3. Environment variables

Backend variables live in `Django/.env` (template in `Django/.env.example`):

```
DJANGO_SECRET_KEY=<generate with python -c "import secrets; print(secrets.token_urlsafe(50))">
DJANGO_DEBUG=True
DJANGO_ALLOWED_HOSTS=localhost,127.0.0.1

DB_ENGINE=django.db.backends.mysql
DB_NAME=gym_management_system
DB_USER=<mysql user>
DB_PASSWORD=<mysql password>
DB_HOST=localhost
DB_PORT=3306
CONN_MAX_AGE=60

GOOGLE_CLIENT_ID=<from Google Cloud Console>
GOOGLE_CLIENT_SECRET=CHANGE_ME_IF_REQUIRED_BY_FLOW

JWT_ACCESS_TOKEN_LIFETIME_MINUTES=15
JWT_REFRESH_TOKEN_LIFETIME_DAYS=7

CORS_ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
CORS_ALLOW_CREDENTIALS=true

FRONTEND_URL=http://localhost:5173

SESSION_COOKIE_SECURE=false
CSRF_COOKIE_SECURE=false
SECURE_SSL_REDIRECT=false

GOOGLE_DEFAULT_ROLE=member
```

`Django/.env` is gitignored. Never commit real secrets.

## 4. Django settings (`Django/myproject/myproject/settings.py`)

- `python-dotenv` loads `Django/.env`.
- `SECRET_KEY`, `DEBUG`, `ALLOWED_HOSTS` from env (secure production defaults; `DEBUG` defaults off in production).
- `INSTALLED_APPS`: `rest_framework`, `rest_framework_simplejwt.token_blacklist`, `corsheaders`, `myapp`, `home`.
- `MIDDLEWARE` includes `CorsMiddleware` before `CommonMiddleware` and `CsrfViewMiddleware`.
- `DATABASES` uses `django.db.backends.mysql` configured via env (`DB_ENGINE`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_PORT`, `CONN_MAX_AGE`). `pymysql` is used as a pure-Python MySQLdb drop-in; install `mysqlclient` on systems that can compile it and swap the driver.
- `REST_FRAMEWORK`: JWT authentication default, `IsAuthenticated` default permission, page-number pagination (size 20), search/ordering filters, `AnonRateThrottle`/`UserRateThrottle`.
- `SIMPLE_JWT`: access/refresh lifetimes from env, `ROTATE_REFRESH_TOKENS=True`, `BLACKLIST_AFTER_ROTATION=True`, `HS256`, `Bearer` header.
- `CORS_ALLOWED_ORIGINS` and `CORS_ALLOW_CREDENTIALS=true` from env.
- A resilient database shim makes `manage.py check` pass when no MySQL server is configured yet; real queries still connect and surface errors through the health endpoint.

## 5. Backend API endpoints (authentication)

| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| POST | `/api/v1/auth/google/` | Verify Google ID token, return JWT + user + role | None |
| POST | `/api/v1/auth/login/` | Email/password login (Django authenticate) | None |
| POST | `/api/v1/auth/register/` | Member self-registration | None |
| GET | `/api/v1/auth/me/` | Authenticated user profile (id, email, role, member_id, trainer_id) | JWT |
| PATCH | `/api/v1/auth/profile/` | Update own profile | JWT |
| POST | `/api/v1/auth/token/refresh/` | Refresh application JWT (rotation + blacklist) | Refresh token |
| POST | `/api/v1/auth/token/verify/` | Verify application JWT | Token |
| POST | `/api/v1/auth/logout/` | Blacklist/invalidate refresh token | Refresh token |

## 6. Role-based permissions

- `IsAuthenticated` — default for all API views.
- `IsStaffUser` — role == `staff`.
- `IsTrainerUser` — role `trainer` or `staff`.
- `IsNutritionistUser` — role `nutritionist` or `staff`.
- `IsOwnerOrStaff` — staff access any record; members/trainers only their own (`member_id` / `trainer_id`).

Role is resolved from the `GoogleAuthAccount` link table (`myapp/models.py`) which maps `auth_user` + `google_sub` + `role` to `member_id` / `trainer_id`.

## 7. Database schema mapping

The 19 existing MySQL tables are mapped in `myapp/models.py` with `db_table` set to the exact table name and `managed = False`, so Django never creates, alters, or drops them. A new Django-managed table `google_auth_accounts` links Django users to Google `sub` values and roles without touching any of the 19 tables.

See `DATABASE_SETUP.md` for migration details.

## 8. Security

- Google tokens verified server-side only; frontend-supplied profile data never trusted.
- No Google client secret or database credentials in frontend code, API responses, or logs.
- `AnonRateThrottle` (20/min) and `UserRateThrottle` (100/min) on auth endpoints.
- CORS restricted to configured origins with credentials enabled.
- IDOR protection: querysets filtered by authenticated user; ownership validated before write/delete.
- `.env` excluded from Git; no hardcoded credentials.

## 9. Testing

Run `python manage.py test myapp`. Google verification is mocked with `unittest.mock.patch`; no real Google credentials are required. 23 tests pass.

## 10. Remaining actions (your credentials)

1. Create a Google Cloud project and OAuth Web client (see `AUTH.md`).
2. Add `GOOGLE_CLIENT_ID` to `Django/.env` (and `VITE_GOOGLE_CLIENT_ID` to `Myproject/.env`).
3. Configure real MySQL credentials in `Django/.env`.
4. Run `python manage.py migrate` against MySQL to create the `google_auth_accounts` table (only Django-managed tables; the 19 existing tables are untouched).
5. Restart Django and test `POST /api/v1/auth/google/` with a real Google ID token.

Google authentication is implementation-ready but not operational until real Google credentials are supplied.
