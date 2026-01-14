"""
Django admin account setup script.
Creates a superuser with username 'admin' and password 'pass@123'.
Run with: python manage.py shell < setup_admin.py
"""

from django.contrib.auth.models import User
from api.models import Team, UserProfile

# Create superuser if it doesn't exist
if not User.objects.filter(username='admin').exists():
    admin_user = User.objects.create_superuser(
        username='admin',
        email='admin@vdart.com',
        password='pass@123',
        first_name='Admin',
        last_name='User'
    )
    print(f"✓ Superuser created: {admin_user.username}")

    # Create admin profile
    admin_team = Team.objects.first() or Team.objects.create(
        id='team-admin',
        name='Admin'
    )
    
    profile, _ = UserProfile.objects.get_or_create(
        user=admin_user,
        defaults={
            'role': 'SuperAdmin',
            'team': admin_team,
            'avatar': 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin',
        }
    )
    print(f"✓ Admin profile created")
else:
    print("✓ Admin user already exists")

print("\n✅ Admin account is ready!")
print("URL: http://localhost:8000/admin")
print("Username: admin")
print("Password: pass@123")
