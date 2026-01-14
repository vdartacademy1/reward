# Django + Frontend Integration Guide

This guide explains how to set up and use the Django backend with the VDart frontend.

## Backend Setup (Django)

### 1. Create and activate virtual environment

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
```

### 2. Install dependencies

```powershell
pip install -r requirements.txt
```

### 3. Run migrations

```powershell
python manage.py migrate
```

### 4. Create a superuser (admin)

```powershell
python manage.py createsuperuser
```

### 5. Load sample data

```powershell
python manage.py shell < seed_data.py
```

This creates:
- 5 sample users (Alice, Bob, Carol, Diana, Admin) with roles and teams
- 3 teams (Engineering, HR, Sales)
- 5 reward types (Innovator, Team Player, Leadership, Customer Focus, Excellence)

### 6. Start the Django dev server

```powershell
python manage.py runserver
```

Django will be available at `http://localhost:8000`.

**Admin panel:** `http://localhost:8000/admin`
- Username: (from superuser creation)
- Edit user join dates and profiles here

---

## Frontend Setup & Configuration

### Option 1: Use In-Memory Backend (Default)

The frontend uses a local in-browser localStorage backend by default. No Django setup needed for basic testing.

```powershell
cd ..  # Go back to frontend root
npm run dev
```

### Option 2: Connect to Django Backend

To switch the frontend to use Django API:

1. **Create a `.env.local` file** in the frontend root:

```env
VITE_USE_DJANGO_BACKEND=true
VITE_DJANGO_BACKEND_URL=http://localhost:8000
```

2. **Restart the frontend dev server:**

```powershell
npm run dev
```

The frontend will now:
- Call `http://localhost:8000/api/working-experience/` for working experience data
- Call `http://localhost:8000/api/profiles/` for user profiles
- Call `http://localhost:8000/api/votes/` for voting operations
- etc.

---

## API Endpoints

### Working Experience (User Profiles with Months of Service)

```http
GET /api/working-experience/
Authorization: Token <token>
```

**Response:**
```json
[
  {
    "user": {
      "id": 1,
      "username": "alice_manager",
      "first_name": "Alice",
      "last_name": "Johnson",
      "email": "alice@example.com"
    },
    "role": "Manager",
    "team": 1,
    "avatar": "https://api.dicebear.com/...",
    "join_date": "2021-06-15",
    "months_of_service": 31
  },
  ...
]
```

### User Profiles

```http
GET /api/profiles/
POST /api/profiles/
PATCH /api/profiles/{id}/
DELETE /api/profiles/{id}/
```

### Teams

```http
GET /api/teams/
POST /api/teams/
PATCH /api/teams/{id}/
DELETE /api/teams/{id}/
```

### Votes / Rewards

```http
GET /api/votes/
POST /api/votes/
PATCH /api/votes/{id}/
DELETE /api/votes/{id}/
```

---

## Authentication

The Django backend uses Token Authentication (Django REST Framework).

### Getting a Token

1. Create a superuser (see Backend Setup step 4)
2. Use the Django admin or a token auth endpoint
3. Store token in frontend: `localStorage['django_auth_token']`

The `djangoAdapter` (in `services/djangoAdapter.ts`) handles token management automatically.

---

## Frontend Integration

### Using Django Backend in Components

Import and use the Django adapter:

```typescript
import { djangoAdapter } from '../services/djangoAdapter';

// Get working experience data
const data = await djangoAdapter.getWorkingExperience();

// Update a user's profile (e.g., join_date)
await djangoAdapter.updateUserProfile(userId, {
  join_date: '2025-01-14'
});
```

### Switching Between Backends at Runtime

The frontend currently supports two modes:

1. **Local Backend** (default) — uses `services/api.ts` with localStorage
2. **Django Backend** — uses `services/djangoAdapter.ts` with Django REST API

To switch at runtime, edit the condition in components or create a configuration service.

---

## Example: Edit Join Date via Django Admin

1. Start Django server: `python manage.py runserver`
2. Go to `http://localhost:8000/admin`
3. Login with superuser credentials
4. Click "User Profiles" → select a user
5. Edit "Join date" field → Save
6. The updated months_of_service is calculated automatically

---

## Troubleshooting

### CORS Errors

If you see CORS errors, ensure `corsheaders` middleware is enabled in Django settings:

```python
INSTALLED_APPS = [
    ...
    'corsheaders',
]

MIDDLEWARE = [
    'corsheaders.middleware.CorsMiddleware',
    ...
]

CORS_ALLOW_ALL_ORIGINS = True  # Dev only; restrict in production
```

### Authentication Errors

Ensure:
1. You have a valid token in `localStorage['django_auth_token']`
2. The token belongs to an active Django user
3. The user has permission to access the endpoint

### Database Errors

Run migrations:

```powershell
python manage.py makemigrations
python manage.py migrate
```

---

## Next Steps

1. **Implement authentication endpoints** — add `/api/login/` and `/api/logout/` for token generation
2. **Add role-based permissions** — restrict endpoints by user role (Employee, Manager, HR, SuperAdmin)
3. **Connect voting workflow** — wire up `/api/votes/` to the VotingPage component
4. **Production deployment** — use a real database (PostgreSQL), Gunicorn server, and environment-specific settings

