# AUTH.md - Google Authentication Credentials Setup Guide

This guide walks you through obtaining and configuring every credential needed to activate Google Login ("Sign in with Google") in the GymOS application.

No prior Google Cloud experience is assumed. Follow the steps in order.

---

## How Google Login works in this project

1. The user clicks the **"Continue with Google"** button on the sign-in panel (`Myproject/src/components/LandingPage.jsx`).
2. Google Identity Services returns a signed **Google ID token** to the browser.
3. The frontend sends that ID token to the Django backend at `POST /api/v1/auth/google/`.
4. The backend verifies the ID token server-side using the official `google-auth` library:
   - signature, issuer (`accounts.google.com`), audience (`GOOGLE_CLIENT_ID`), expiry, and `email_verified == true`.
5. On success, the backend creates (or finds) a Django user, links it to the Google account via the Google account's stable `sub` identifier, and issues application **JWT access + refresh tokens**.
6. The frontend stores the short-lived access token in memory and sends `Authorization: Bearer ACCESS_TOKEN` on later requests.

Important: This implementation uses Google's **ID token verification flow**. It does **not** use a server-side redirect callback, so **authorized redirect URIs are not required** and **`GOOGLE_CLIENT_SECRET` is not required** on the backend for this flow.

---

## A. Google Cloud Console setup

### 1. Open the Google Cloud Console

Open https://console.cloud.google.com/ and sign in with a Google account.

### 2. Create or select a Google Cloud project

- From the project picker (top of the page), click **New Project** or select an existing project.
- Give it a name (for example, "GymOS - Google Login").
- Note the **Project ID** — you may need it later, but it is not placed in `.env`.

### 3. Configure the Google Auth Platform

- In the left navigation, go to **APIs & Services > Library**.
- Search for and enable the **Google Identity Services** API (this powers the Sign-In with Google button).
- Also ensure the **Google People API** / **Google OAuth2 API** are enabled if you plan to read profile data; for ID token verification only, enabling Google Identity Services is sufficient.

### 4. Configure the OAuth consent screen

- Go to **APIs & Services > OAuth consent screen**.
- Choose **External** (unless you are inside a Google Workspace organization).
- Fill in:
  - **App name**: for example, "GymOS"
  - **User support email**: your email
  - **Developer contact information**: your email
- Click **Save and Continue**.
- On the **Scopes** step, you can leave the default scopes (no scopes are required for ID token verification). Click **Save and Continue**.
- On the **Test users** step, add your own Google email address (and any other emails you want to test with). This is required while the app is in **Testing** publishing status.
- Click **Save and Continue**, then back on the dashboard click **Publish App** if you want to move it out of Testing mode. For localhost development, **Testing** mode with your email added as a test user is enough.

### 5. Configure the audience and authorized test users (if required)

- While the app is in **Testing** publishing status, only users added on the **Test users** page can sign in.
- Add the Google account(s) you will use to test the application.

### 6. Navigate to Credentials

- Go to **APIs & Services > Credentials**.

### 7. Create an OAuth 2.0 Client ID

- Click **Create Credentials > OAuth client ID**.
- **Application type**: select **Web application**.
- **Name**: for example, "GymOS Web Client".

### 8. Configure authorized JavaScript origins

This tells Google which domains are allowed to initiate the Sign-In with Google button from the browser.

Add your frontend origin(s):

- Development: `http://localhost:5173`
- Development: `http://127.0.0.1:5173`
- Production: `https://your-domain.com` (replace with your real production frontend domain)

These must match your actual application URLs exactly (including `http` vs `https` and the port).

### 9. Authorized redirect URIs (not required for this flow)

This implementation uses Google's **ID token verification flow** (the browser receives an ID token and posts it to Django). It does **not** use a server-side OAuth redirect callback, so **authorized redirect URIs are not required**.

You may leave the **Authorized redirect URIs** field empty. If you later switch to a different OAuth flow (for example, an authorization-code flow with a backend redirect endpoint), add your backend callback here (for example, `https://api.your-domain.com/api/v1/auth/google/callback/`), but that flow is **not** implemented in this codebase.

### 10. Save the configuration

- Click **Create**.
- A dialog shows your **Client ID** and **Client Secret**.
- Copy the **Client ID** — you will place it in `.env` as `GOOGLE_CLIENT_ID`.
- The **Client Secret** is shown only once. For this ID-token flow you do **not** need it on the backend, but keep it safe if you ever switch flows.

---

## B. Credentials required

| Credential | Purpose | Where to obtain | Mandatory? |
|---|---|---|---|
| `GOOGLE_CLIENT_ID` | Identifies the application to Google; validates the ID token audience | Google Cloud Console > APIs & Services > Credentials > OAuth 2.0 Client ID | **Yes** |
| `GOOGLE_CLIENT_SECRET` | Server-side OAuth secret | Google Cloud Console > OAuth client | **No** — not required for the ID token verification flow used here |
| `DJANGO_SECRET_KEY` | Django cryptographic signing (JWT signing, sessions, cookies) | Generate locally (see below) | **Yes** |
| `DB_NAME` | MySQL database name | Your MySQL provider / local MySQL install | **Yes** |
| `DB_USER` | MySQL username | Your MySQL provider | **Yes** |
| `DB_PASSWORD` | MySQL password | Your MySQL provider | **Yes** |
| `DB_HOST` | MySQL hostname | Your MySQL provider (`localhost` for local) | **Yes** |
| `DB_PORT` | MySQL port | Your MySQL provider (`3306` default) | **Yes** |

### Generating `DJANGO_SECRET_KEY`

Run this in the Django virtual environment:

```
python -c "import secrets; print(secrets.token_urlsafe(50))"
```

Copy the output into `.env` as `DJANGO_SECRET_KEY`.

**Mandatory vs optional:** `GOOGLE_CLIENT_ID`, `DJANGO_SECRET_KEY`, and all MySQL variables are mandatory to run the application. `GOOGLE_CLIENT_SECRET` is optional for the ID token flow implemented here (leave it as the placeholder `CHANGE_ME_IF_REQUIRED_BY_FLOW`).

---

## C. Google OAuth configuration

### What authorized JavaScript origins mean

These are the origins (scheme + host + port) from which your frontend is allowed to load the Google Sign-In button and request an ID token. Google rejects sign-in attempts from origins not on this list (error: `origin_mismatch`).

### What authorized redirect URIs mean

These are the backend URLs Google is allowed to redirect to after an authorization-code grant. **This project does not use a redirect-based OAuth flow**, so redirect URIs are not required. Do not add a redirect URI unless you change the authentication flow.

### Localhost configuration

- Frontend origin: `http://localhost:5173`
- Backend (Django): `http://localhost:8000`
- Add `http://localhost:5173` (and `http://127.0.0.1:5173`) as an **Authorized JavaScript origin**.
- No redirect URI is needed for localhost with this flow.

### Production domain configuration

Replace the examples below with your real domains:

- Production frontend: `https://your-domain.com`
- Production backend: `https://api.your-domain.com`

Add `https://your-domain.com` as an **Authorized JavaScript origin**. You do **not** need to add the backend URL as a JavaScript origin — only the origin that serves the frontend page that loads the Google button.

### Development vs production

Create **two** OAuth clients (or one client with both origins configured):

- Development client: origins `http://localhost:5173`, `http://127.0.0.1:5173`
- Production client: origins `https://your-domain.com`

Use the development Client ID in your local `.env` and the production Client ID in your production `.env`.

### Common mismatch errors

- `redirect_uri_mismatch`: You are using a redirect-based flow, but this project does not. Ignore redirect URIs; make sure you are using the Sign-In with Google button (ID token flow), not a custom OAuth redirect.
- `origin_mismatch`: The frontend origin making the sign-in request is not listed in **Authorized JavaScript origins**. Add the exact origin (including port and `http`/`https`) from the browser address bar.
- `invalid_request` / `idpiframe initialization failure`: Usually means the origin is not authorized or the script is blocked.

---

## D. Configure the `.env` file

### Where `.env` is located

- Frontend: `Myproject/.env` (Vite variables prefixed with `VITE_`)
- Backend: `Django/.env` (Django variables)

### Example `.env` (placeholders — replace with your real values)

`Myproject/.env`:

```
VITE_API_BASE_URL=http://localhost:8000/api/v1
VITE_ENABLE_SEED_DATA=false
VITE_GOOGLE_CLIENT_ID=YOUR_GOOGLE_CLIENT_ID_FROM_CLOUD_CONSOLE
```

`Django/.env`:

```
DJANGO_SECRET_KEY=YOUR_GENERATED_SECRET_KEY
DJANGO_DEBUG=True
DJANGO_ALLOWED_HOSTS=localhost,127.0.0.1

DB_ENGINE=django.db.backends.mysql
DB_NAME=gym_management_system
DB_USER=YOUR_MYSQL_USER
DB_PASSWORD=YOUR_MYSQL_PASSWORD
DB_HOST=localhost
DB_PORT=3306
CONN_MAX_AGE=60

GOOGLE_CLIENT_ID=YOUR_GOOGLE_CLIENT_ID_FROM_CLOUD_CONSOLE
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

### Formatting tips

- Do **not** wrap values in quotes unless the value itself contains spaces or commas.
- Separate multiple comma-separated values with commas and no spaces (or spaces are fine for `CORS_ALLOWED_ORIGINS` as parsed).
- Never put real secrets in `.env.example` — it contains only placeholder values like `CHANGE_ME`.

### Keeping `.env` out of GitHub

- `.env` is listed in `.gitignore` in both `Myproject/` and `Django/`, so it will not be committed.
- Confirm `.env` is not tracked: `git status` should not list `.env`.
- Use separate development and production credentials: never use production Google/MySQL secrets in local development.

### Restart Django after changing environment variables

Environment variables are read when Django starts. After editing `Django/.env`, restart the Django development server:

```
# In the Django virtual environment
python manage.py runserver
```

Stop the running server (`Ctrl+C`) and start it again for changes to take effect.

---

## E. Google Login activation checklist

- [ ] Google Cloud project created.
- [ ] Google Identity Services API enabled.
- [ ] OAuth consent screen configured.
- [ ] Test users added (required while in Testing publishing status).
- [ ] OAuth 2.0 Client ID (Web application) generated.
- [ ] Authorized JavaScript origins configured (`http://localhost:5173`, plus production domain).
- [ ] Authorized redirect URIs left empty (not used by this ID token flow).
- [ ] `GOOGLE_CLIENT_ID` added to `Django/.env` and `Myproject/.env`.
- [ ] `GOOGLE_CLIENT_SECRET` left as placeholder (not required for this flow).
- [ ] `DJANGO_SECRET_KEY` generated and added to `Django/.env`.
- [ ] MySQL credentials (`DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_PORT`) configured.
- [ ] Django database connectivity verified (`GET /api/v1/health/database/` returns connected).
- [ ] Google Login tested on localhost.
- [ ] Google Login tested on production domain.
- [ ] Application JWT authentication verified (access token, refresh, logout).

---

## F. Troubleshooting

**Error 400: `redirect_uri_mismatch`**
- Cause: A redirect-based OAuth flow is being used, but this project uses the ID token button flow with no redirect URI.
- Fix: Make sure the frontend is calling `POST /api/v1/auth/google/` with a Google ID token (Sign-In with Google button), not opening a Google OAuth authorization URL. Leave Authorized redirect URIs empty.

**Error 403: `access_denied`**
- Cause: The user is not a registered test user while the app is in Testing mode, or the consent screen is not configured.
- Fix: Add the user's Google email to **Test users** in the OAuth consent screen, or publish the app.

**Invalid Google Client ID**
- Cause: `GOOGLE_CLIENT_ID` in `.env` is misspelled, is `CHANGE_ME`, or belongs to a different project.
- Fix: Copy the Client ID exactly from Google Cloud Console > Credentials.

**OAuth consent screen not configured**
- Fix: Complete the OAuth consent screen setup (App name, support email, developer contact).

**App in Testing mode / user not added as a test user**
- Fix: While publishing status is **Testing**, only listed test users can sign in. Add your email or publish the app.

**Invalid or expired Google ID token**
- Cause: The ID token was issued for a different client ID, expired, or was tampered with.
- Fix: Re-authenticate with Google; ensure `GOOGLE_CLIENT_ID` matches the client that issued the token.

**CORS errors**
- Cause: The frontend origin is not in Django's `CORS_ALLOWED_ORIGINS`.
- Fix: Add your frontend origin (e.g. `http://localhost:5173`) to `CORS_ALLOWED_ORIGINS` in `Django/.env` and restart Django.

**Django database connection errors**
- Cause: MySQL credentials in `Django/.env` are placeholders or the MySQL server is not reachable.
- Fix: Fill in real MySQL credentials and confirm the server is running. The `/api/v1/health/database/` endpoint reports connectivity without exposing credentials.

**JWT authentication failures**
- Cause: Missing or expired `Authorization: Bearer ACCESS_TOKEN` header, or wrong secret.
- Fix: Include the access token on protected requests; refresh via `POST /api/v1/auth/token/refresh/` when the access token expires.

---

## G. Final instructions

### Credentials I need to configure manually

| Credential | `.env` variable | Where to obtain | Mandatory |
|---|---|---|---|
| Google OAuth Client ID | `GOOGLE_CLIENT_ID` | Google Cloud Console > Credentials > OAuth 2.0 Client ID | **Yes** |
| Google OAuth Client Secret | `GOOGLE_CLIENT_SECRET` | Google Cloud Console > OAuth client | No (not used by ID token flow) |
| Django secret key | `DJANGO_SECRET_KEY` | `python -c "import secrets; print(secrets.token_urlsafe(50))"` | **Yes** |
| MySQL database name | `DB_NAME` | Your MySQL provider | **Yes** |
| MySQL username | `DB_USER` | Your MySQL provider | **Yes** |
| MySQL password | `DB_PASSWORD` | Your MySQL provider | **Yes** |
| MySQL host | `DB_HOST` | Your MySQL provider | **Yes** |
| MySQL port | `DB_PORT` | Your MySQL provider | **Yes** |

Once these are placed in `Django/.env` (and `VITE_GOOGLE_CLIENT_ID` in `Myproject/.env`), restart Django and Google Login will be functional on your configured domain. Until real Google credentials are supplied, Google authentication is **not** operational — this is implementation-ready code awaiting your credentials.
