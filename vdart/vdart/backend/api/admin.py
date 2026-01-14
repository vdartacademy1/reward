from django.contrib import admin
from .models import Team, UserProfile, Reward, Vote

@admin.register(Team)
class TeamAdmin(admin.ModelAdmin):
    list_display = ('id', 'name', 'manager', 'hr')
    search_fields = ('name',)

@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'role', 'team', 'join_date')
    list_filter = ('role', 'team')
    search_fields = ('user__username', 'user__first_name', 'user__last_name')

@admin.register(Reward)
class RewardAdmin(admin.ModelAdmin):
    list_display = ('id', 'title', 'votable', 'data_driven')

@admin.register(Vote)
class VoteAdmin(admin.ModelAdmin):
    list_display = ('id', 'voter', 'nominee_user', 'nominee_team', 'reward', 'timestamp')
