"""
Django seed script to populate initial data (users, teams, rewards).
Run with: python manage.py shell < seed_data.py
"""

from django.contrib.auth.models import User
from api.models import Team, UserProfile, Reward
from datetime import date, timedelta

# Clear existing data (optional)
# User.objects.all().delete()
# Team.objects.all().delete()
# Reward.objects.all().delete()

# Create Teams
team_dev = Team.objects.create(
    id='team-dev',
    name='Engineering'
)

team_hr = Team.objects.create(
    id='team-hr',
    name='Human Resources'
)

team_sales = Team.objects.create(
    id='team-sales',
    name='Sales & Marketing'
)

# Create Users and UserProfiles
users_data = [
    {
        'username': 'alice_manager',
        'first_name': 'Alice',
        'last_name': 'Johnson',
        'email': 'alice@example.com',
        'role': 'Manager',
        'team': team_dev,
        'join_date': date(2021, 6, 15),
    },
    {
        'username': 'bob_employee',
        'first_name': 'Bob',
        'last_name': 'Smith',
        'email': 'bob@example.com',
        'role': 'Employee',
        'team': team_dev,
        'join_date': date(2022, 3, 20),
    },
    {
        'username': 'carol_hr',
        'first_name': 'Carol',
        'last_name': 'Davis',
        'email': 'carol@example.com',
        'role': 'HR',
        'team': team_hr,
        'join_date': date(2020, 1, 10),
    },
    {
        'username': 'diana_sales',
        'first_name': 'Diana',
        'last_name': 'Wilson',
        'email': 'diana@example.com',
        'role': 'Employee',
        'team': team_sales,
        'join_date': date(2023, 7, 5),
    },
    {
        'username': 'admin',
        'first_name': 'Admin',
        'last_name': 'User',
        'email': 'admin@example.com',
        'role': 'SuperAdmin',
        'team': team_hr,
        'join_date': date(2020, 1, 1),
    },
]

for user_data in users_data:
    role = user_data.pop('role')
    team = user_data.pop('team')
    join_date = user_data.pop('join_date')

    user, created = User.objects.get_or_create(
        username=user_data['username'],
        defaults={
            'first_name': user_data['first_name'],
            'last_name': user_data['last_name'],
            'email': user_data['email'],
        }
    )

    profile, _ = UserProfile.objects.get_or_create(
        user=user,
        defaults={
            'role': role,
            'team': team,
            'join_date': join_date,
            'avatar': f'https://api.dicebear.com/7.x/avataaars/svg?seed={user.username}',
        }
    )
    print(f"✓ User: {user.username} ({role}) joined {join_date}")

# Create Rewards
rewards_data = [
    {
        'id': 'award-innovator',
        'title': 'Innovator',
        'description': 'For innovative solutions and creative problem-solving',
        'icon': '💡',
        'votable': True,
    },
    {
        'id': 'award-team-player',
        'title': 'Team Player',
        'description': 'For exceptional collaboration and teamwork',
        'icon': '🤝',
        'votable': True,
    },
    {
        'id': 'award-leader',
        'title': 'Leadership',
        'description': 'For outstanding leadership and mentorship',
        'icon': '👑',
        'votable': True,
    },
    {
        'id': 'award-customer-focus',
        'title': 'Customer Focus',
        'description': 'For going above and beyond for customers',
        'icon': '⭐',
        'votable': True,
    },
    {
        'id': 'award-excellence',
        'title': 'Excellence',
        'description': 'For consistently delivering high-quality work',
        'icon': '🏆',
        'votable': True,
    },
]

for reward_data in rewards_data:
    reward, created = Reward.objects.get_or_create(
        id=reward_data['id'],
        defaults={
            'title': reward_data['title'],
            'description': reward_data['description'],
            'icon': reward_data['icon'],
            'votable': reward_data['votable'],
        }
    )
    if created:
        print(f"✓ Reward: {reward.title}")

print("\n✅ Seed data loaded successfully!")
