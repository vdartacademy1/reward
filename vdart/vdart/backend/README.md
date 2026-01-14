# Django backend for VDart — quick start

This folder contains a minimal Django + Django REST Framework backend scaffold for the Working Experience and admin endpoints.

Quick setup (Windows):

1. Create a virtual environment and activate it

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

2. Install dependencies

```powershell
pip install -r requirements.txt
```

3. Run migrations and start dev server

```powershell
cd backend
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

API endpoints (examples):
- `GET /api/users/` — list users/profiles
- `GET /api/teams/` — list teams
- `GET /api/working-experience/` — list calculated months per user (via `UserProfile` join_date)

You can edit join dates and user profiles via the Django admin (http://127.0.0.1:8000/admin) after creating a superuser.
