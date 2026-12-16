# DATABASE_SETUP.md

MySQL connectivity and schema mapping for the GymOS Django backend.

## 1. Database

- Database name: `gym_management_system`
- Engine: `django.db.backends.mysql` (Django's official MySQL backend)
- Driver: `pymysql` (pure-Python MySQLdb drop-in, installed in this environment). On systems that can compile `mysqlclient`, install `mysqlclient==2.2.4` and switch `DB_ENGINE`/driver accordingly — `django.db.backends.mysql` works with both.

## 2. MySQL installation / cloud setup

### Local MySQL

1. Install MySQL Server (e.g. MySQL Community Server, MariaDB, or via Docker).
2. Start the service and confirm it listens on `127.0.0.1:3306`.
3. Create the database and a user:

```sql
CREATE DATABASE IF NOT EXISTS gym_management_system CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS 'gymuser'@'localhost' IDENTIFIED BY 'STRONG_PASSWORD';
GRANT ALL PRIVILEGES ON gym_management_system.* TO 'gymuser'@'localhost';
FLUSH PRIVILEGES;
```

### Remote / cloud MySQL (RDS, Azure Database for MySQL, etc.)

- Provision a MySQL 8.0+ instance.
- Create database `gym_management_system` and a user with password.
- Allow inbound access from the Django host (port 3306).
- Use `DB_HOST` / `DB_PORT` for the remote endpoint; enable SSL if required by the provider (add to `DATABASES["default"]["OPTIONS"]["ssl"]` if needed).

## 3. Credential configuration

Edit `Django/.env` (template: `Django/.env.example`):

```
DB_ENGINE=django.db.backends.mysql
DB_NAME=gym_management_system
DB_USER=gymuser
DB_PASSWORD=STRONG_PASSWORD
DB_HOST=localhost
DB_PORT=3306
CONN_MAX_AGE=60
```

Never commit `Django/.env` — it is gitignored.

## 4. Django connectivity

`Django/myproject/myproject/settings.py` reads all database settings from environment variables via `python-dotenv` and builds `DATABASES["default"]` with `CONN_MAX_AGE` for persistent connections and `utf8mb4` / strict SQL mode options.

A database connection verification mechanism is provided at:

```
GET /api/v1/health/database/
```

It returns `{"database": "connected", ...}` when MySQL is reachable, or `{"database": "unavailable", ...}` (HTTP 503) when it is not — without exposing credentials.

## 5. Schema mapping and the `google_auth_accounts` resolution

### The 19-table 3NF schema (source of truth)

All 19 existing MySQL tables are mapped in `myapp/models.py` with:

- `db_table` set to the exact table name (`members`, `trainers`, `payment`, `attendance`, etc.)
- `managed = False` — Django never issues `CREATE TABLE`, `ALTER TABLE`, or `DROP TABLE` for these.
- Exact column names and primary keys preserved (`member_id`, `trainer_id`, `plan_id`, `mem_sub_id`, `att_id`, `payment_id`, etc.).
- 3NF transitive relationships on `payment` and `attendance` (via `mem_sub_id` → `member_membership.member_id`) respected through the `mem_sub_id` integer column.

### Schema conflict: no `google_sub` column

The existing schema stores `email_id`, `phone_no`, `full_name`/`trainer_name` on `members` and `trainers`, but has **no `google_sub` column and no unified auth mapping table**. Adding a column to those externally managed tables would be destructive and out of scope.

### Resolution: `google_auth_accounts` link table

A single new Django-managed table, `google_auth_accounts`, resolves the conflict without touching any of the 19 tables:

| Column | Purpose |
|---|---|
| `id` | Primary key |
| `user_id` | FK → Django `auth_user` |
| `google_sub` | Google's stable account identifier (`sub`), unique |
| `email` | Google-verified email |
| `full_name`, `picture_url` | Permitted Google profile data |
| `role` | `member` / `staff` / `trainer` / `nutritionist` |
| `member_id` | Links to `members.member_id` when known |
| `trainer_id` | Links to `trainers.trainer_id` when known |
| `created_at` | Record creation time |

- `managed = True` → Django creates/maintains only this table via migrations.
- The Google `sub` (not the email) is used as the external account identifier, preventing duplicate Google accounts and avoiding dependence on email immutability.
- Existing email accounts (`members.email_id` / `trainers.email_id`) are **not** automatically linked to an unverified Google account. Role matching by email is only used as a hint for new self-registration (e.g. a Google email matching a `trainers.email_id` is assigned the `trainer` role).

## 6. Migration instructions

1. Create the migration for Django-managed tables only:

```bash
cd Django/myproject
python manage.py makemigrations myapp
```

This produces `myapp/migrations/0001_initial.py`. The 19 schema tables are recorded as `managed = False` (state only — no SQL issued against them); only `google_auth_accounts` (plus Django's built-in `auth_user`, `sessions`, `token_blacklist`, etc.) is created.

2. Apply migrations:

```bash
python manage.py migrate
```

On a real MySQL instance this creates:
- Django's `auth_user`, `sessions`, `token_blacklist`, `django_migrations`, `contenttypes`, `admin_log` tables
- The new `google_auth_accounts` table

It does **not** create, alter, or drop any of the 19 existing MySQL tables.

3. Never run `makemigrations`/`migrate` in a way that touches the 19 tables — they remain `managed = False`.

## 7. Verification

```bash
python manage.py check
```

Database connectivity (when real credentials are supplied):

```bash
curl -i http://localhost:8000/api/v1/health/database/
```

Expected (connected): `{"database": "connected", "engine": "django.db.backends.mysql"}`.
Expected (placeholders / no server): `{"database": "unavailable", ...}` with HTTP 503 — no credentials exposed.
