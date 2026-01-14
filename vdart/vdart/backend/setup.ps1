# Django Backend Setup Script for Windows
# This script sets up Django, creates migrations, and creates the admin account

$backendPath = "c:\Users\academytraining\Downloads\vdart\vdart\vdart\backend"
$venvPath = "$backendPath\.venv"

Write-Host "VDart Django Backend Setup" -ForegroundColor Cyan
Write-Host "===========================" -ForegroundColor Cyan

# Step 1: Navigate to backend
Write-Host "`n[1/6] Navigating to backend folder..." -ForegroundColor Yellow
cd $backendPath

# Step 2: Create virtual environment
if (-Not (Test-Path $venvPath)) {
    Write-Host "[2/6] Creating virtual environment..." -ForegroundColor Yellow
    python -m venv .venv
    Write-Host "[OK] Virtual environment created" -ForegroundColor Green
} else {
    Write-Host "[2/6] Virtual environment already exists" -ForegroundColor Green
}

# Step 3: Activate virtual environment
Write-Host "[3/6] Activating virtual environment..." -ForegroundColor Yellow
& "$venvPath\Scripts\Activate.ps1"

# Step 4: Install dependencies
Write-Host "[4/6] Installing dependencies..." -ForegroundColor Yellow
pip install -q -r requirements.txt
Write-Host "[OK] Dependencies installed" -ForegroundColor Green

# Step 5: Run migrations
Write-Host "[5/6] Running database migrations..." -ForegroundColor Yellow
python manage.py migrate --noinput
Write-Host "[OK] Migrations completed" -ForegroundColor Green

# Step 6: Create admin account and load sample data
Write-Host "[6/6] Setting up admin account and sample data..." -ForegroundColor Yellow
Get-Content setup_admin.py | python manage.py shell
Get-Content seed_data.py | python manage.py shell

Write-Host "`nDjango Setup Complete!" -ForegroundColor Green
Write-Host "=======================" -ForegroundColor Green
Write-Host "Admin Panel URL: http://localhost:8000/admin" -ForegroundColor Cyan
Write-Host "Username: admin" -ForegroundColor Cyan
Write-Host "Password: pass@123" -ForegroundColor Cyan
Write-Host "`nTo start Django server, run:" -ForegroundColor Yellow
Write-Host "python manage.py runserver" -ForegroundColor White
