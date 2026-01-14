from django.db import models
from django.contrib.auth.models import User

class Team(models.Model):
    id = models.CharField(max_length=64, primary_key=True)
    name = models.CharField(max_length=200)
    manager = models.ForeignKey(User, related_name='managed_teams', on_delete=models.SET_NULL, null=True, blank=True)
    hr = models.ForeignKey(User, related_name='hr_teams', on_delete=models.SET_NULL, null=True, blank=True)
    employee_ids = models.JSONField(default=list, blank=True)  # optional convenience

    def __str__(self):
        return self.name


class UserProfile(models.Model):
    ROLE_CHOICES = [
        ('Employee', 'Employee'),
        ('Manager', 'Manager'),
        ('HR', 'HR'),
        ('SuperAdmin', 'SuperAdmin'),
        ('CEO', 'CEO'),
        ('CFO', 'CFO'),
        ('CHO', 'CHO'),
    ]
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    role = models.CharField(max_length=32, choices=ROLE_CHOICES, default='Employee')
    team = models.ForeignKey(Team, on_delete=models.SET_NULL, null=True, blank=True)
    avatar = models.URLField(blank=True, default='')
    join_date = models.DateField(null=True, blank=True)

    def __str__(self):
        return f"{self.user.username} profile"


class Reward(models.Model):
    id = models.CharField(max_length=64, primary_key=True)
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    icon = models.CharField(max_length=200, blank=True)
    color = models.CharField(max_length=200, blank=True)
    votable = models.BooleanField(default=True)
    data_driven = models.BooleanField(default=False)

    def __str__(self):
        return self.title


class Vote(models.Model):
    id = models.CharField(max_length=64, primary_key=True)
    voter = models.ForeignKey(User, related_name='votes_given', on_delete=models.CASCADE)
    nominee_user = models.ForeignKey(User, related_name='nominations_received', on_delete=models.CASCADE, null=True, blank=True)
    nominee_team = models.ForeignKey(Team, related_name='team_nominations', on_delete=models.CASCADE, null=True, blank=True)
    reward = models.ForeignKey(Reward, on_delete=models.CASCADE)
    timestamp = models.DateTimeField(auto_now_add=True)
    comment = models.TextField(blank=True)

    def __str__(self):
        return self.id
