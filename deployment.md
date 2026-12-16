# DEPLOYMENT.md

Production deployment instructions for the GymOS backend and frontend integration.

## 1. Backend deployment

### Prerequisites

- Python 3.11+ with `venv`
- MySQL 8.0+ database named `gym_management_system`
- Google Cloud OAuth Web client (Client ID)
- A domain served over HTTPS (production)

### Steps

1. Clone/copy the `Django/` directory to the server.
2. Create and activate a virtual environment:

```bash
python -m venv myenv
source myenv/bin/activate   # Linux/macOS
# Windows: myenv\Scripts\activate
```

3. Install dependencies:

```bash
pip install -r requirements.txt
```

4. Create `Django/.env` from `Django/.env.example` and fill in production values:

```
DJANGO_SECRET_KEY=<strong random key>
DJANGO_DEBUG=False
DJANGO_ALLOWED_HOSTS=api.your-domain.com,www.your-domain.com

DB_ENGINE=django.db.backends.mysql
DB_NAME=gym_management_system
DB_USER=<prod mysql user>
DB_PASSWORD=<prod mysql password>
DB_HOST=<prod mysql host>
DB_PORT=3306
CONN_MAX_AGE=60

GOOGLE_CLIENT_ID=<prod Google OAuth Client ID>
GOOGLE_CLIENT_SECRET=CHANGE_ME_IF_REQUIRED_BY_FLOW

JWT_ACCESS_TOKEN_LIFETIME_MINUTES=15
JWT_REFRESH_TOKEN_LIFETIME_DAYS=7

CORS_ALLOWED_ORIGINS=https://your-domain.com
CORS_ALLOW_CREDENTIALS=true

FRONTEND_URL=https://your-domain.com

SESSION_COOKIE_SECURE=true
CSRF_COOKIE_SECURE=true
SECURE_SSL_REDIRECT=true

GOOGLE_DEFAULT_ROLE=member
```

**Production security:** set `DJANGO_DEBUG=False`, `SESSION_COOKIE_SECURE=true`, `CSRF_COOKIE_SECURE=true`, `SECURE_SSL_REDIRECT=true`. Never enable `DEBUG` in production.

5. Create the migration for Django-managed tables:

```bash
python manage.py makemigrations myapp
python manage.py migrate
```

This creates `google_auth_accounts` and Django's auth/session/token tables. It does **not** touch the 19 existing MySQL tables (all `managed = False`). Make sure the 19 tables already exist in `gym_management_system` before deploying.

6. Collect static files (if serving static):

```bash
python manage.py collectstatic
```

7. Run behind a production WSGI/ASGI server (gunicorn, uvicorn, or similar) behind HTTPS (nginx/ALB):

```bash
gunicorn myproject.wsgi:application --bind 0.0.0.0:8000
```

### Database

- Ensure the MySQL user has privileges on `gym_management_system`.
- For cloud MySQL (RDS/Azure), configure `DB_HOST`/`DB_PORT` and enable SSL in `DATABASES["default"]["OPTIONS"]["ssl"]` if the provider requires it.
- Verify connectivity: `GET https://api.your-domain.com/api/v1/health/database/` should return `{"database": "connected"}`.

## 2. Frontend integration

The React + Vite frontend lives in `Myproject/`.

1. Create `Myproject/.env` from `Myproject/.env.example`:

```
VITE_API_BASE_URL=https://api.your-domain.com/api/v1
VITE_ENABLE_SEED_DATA=false
VITE_GOOGLE_CLIENT_ID=<prod Google OAuth Client ID>
```

2. Install dependencies and build:

```bash
cd Myproject
npm install
npm run build
```

3. Serve `dist/` over HTTPS (nginx, Vercel, or similar).

### Google OAuth production configuration

- In Google Cloud Console, add your production frontend origin (`https://your-domain.com`) to the OAuth client's **Authorized JavaScript origins**.
- Authorized redirect URIs are **not required** (ID token flow).
- Set `VITE_GOOGLE_CLIENT_ID` to the production Client ID.
- `VITE_API_BASE_URL` must point to the production backend (`https://api.your-domain.com/api/v1`).

### CORS

Set `CORS_ALLOWED_ORIGINS` in `Django/.env` to the production frontend origin(s), e.g. `https://your-domain.com`. `CORS_ALLOW_CREDENTIALS=true` is set.

### Tokens

- Access token: kept in memory (`setAccessToken` in `Myproject/src/services/api.js`), sent as `Authorization: Bearer <access>`.
- Refresh token: kept in memory (not `localStorage`). For production hardening, migrate refresh tokens to `HttpOnly`, `Secure`, `SameSite` cookies with CSRF protection (documented in `AUTHENTICATION_SETUP.md`).
- Expired access tokens are retried automatically once via `POST /api/v1/auth/token/refresh/`.

### Role-based redirect

After successful Google login, the user is redirected to their role portal (`member`, `staff`, `trainer`, `nutritionist`) based on the role resolved by the backend.

## 3. Environment variable summary

| Variable | File | Production example | Required |
|---|---|---|---|
| `VITE_API_BASE_URL` | `Myproject/.env` | `https://api.your-domain.com/api/v1` | Yes |
| `VITE_ENABLE_SEED_DATA` | `Myproject/.env` | `false` | Yes |
| `VITE_GOOGLE_CLIENT_ID` | `Myproject/.env` | Google OAuth Client ID | Yes |
| `DJANGO_SECRET_KEY` | `Django/.env` | random secret | Yes |
| `DJANGO_DEBUG` | `Django/.env` | `False` | Yes |
| `DJANGO_ALLOWED_HOSTS` | `Django/.env` | `api.your-domain.com` | Yes |
| `DB_*` | `Django/.env` | MySQL connection | Yes |
| `GOOGLE_CLIENT_ID` | `Django/.env` | Google OAuth Client ID | Yes |
| `JWT_ACCESS_TOKEN_LIFETIME_MINUTES` | `Django/.env` | `15` | No |
| `JWT_REFRESH_TOKEN_LIFETIME_DAYS` | `Django/.env` | `7` | No |
| `CORS_ALLOWED_ORIGINS` | `Django/.env` | `https://your-domain.com` | Yes |
| `FRONTEND_URL` | `Django/.env` | `https://your-domain.com` | No |

## 4. HTTPS and CORS requirements

- Serve both frontend and backend over HTTPS in production.
- Set `SECURE_SSL_REDIRECT=true`, `SESSION_COOKIE_SECURE=true`, `CSRF_COOKIE_SECURE=true` in Django.
- Configure `CORS_ALLOWED_ORIGINS` to exactly match the frontend origin(s); do not use wildcards with credentials.
- Add the frontend origin to Google Cloud Console **Authorized JavaScript origins**.

## 5. Checklist before going live

- [ ] Google Cloud OAuth client created for production domain
- [ ] Production frontend origin added to Authorized JavaScript origins
- [ ] `Django/.env` filled with real secrets, `DEBUG=False`
- [ ] `Myproject/.env` filled with production API base URL and Client ID
- [ ] MySQL `gym_management_system` reachable; `/api/v1/health/database/` returns connected
- [ ] `python manage.py migrate` run (creates only Django-managed tables)
- [ ] Frontend built (`npm run build`) and served over HTTPS
- [ ] Google Login tested on production domain
- [ ] `.env` files confirmed gitignored and not committed

## 6. Credentials you must supply

- Google OAuth Client ID (`GOOGLE_CLIENT_ID` / `VITE_GOOGLE_CLIENT_ID`)
- MySQL credentials (`DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_PORT`)
- `DJANGO_SECRET_KEY`

Google authentication is implementation-ready but not operational until these real credentials are configured.
