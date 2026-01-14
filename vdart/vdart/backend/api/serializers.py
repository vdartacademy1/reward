from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Team, UserProfile, Reward, Vote

class TeamSerializer(serializers.ModelSerializer):
    class Meta:
        model = Team
        fields = ['id', 'name', 'manager', 'hr', 'employee_ids']

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'first_name', 'last_name', 'email']

class UserProfileSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    months_of_service = serializers.SerializerMethodField()

    class Meta:
        model = UserProfile
        fields = ['user', 'role', 'team', 'avatar', 'join_date', 'months_of_service']

    def get_months_of_service(self, obj):
        from datetime import date
        if not obj.join_date:
            return None
        today = date.today()
        delta = (today.year - obj.join_date.year) * 12 + (today.month - obj.join_date.month)
        return delta

class RewardSerializer(serializers.ModelSerializer):
    class Meta:
        model = Reward
        fields = '__all__'

class VoteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Vote
        fields = '__all__'
