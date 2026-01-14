from rest_framework import viewsets, permissions
from django.contrib.auth.models import User
from .models import Team, UserProfile, Reward, Vote
from .serializers import TeamSerializer, UserProfileSerializer, RewardSerializer, VoteSerializer, UserSerializer
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView
from datetime import date

class TeamViewSet(viewsets.ModelViewSet):
    queryset = Team.objects.all()
    serializer_class = TeamSerializer
    permission_classes = [permissions.IsAuthenticated]

class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

class UserProfileViewSet(viewsets.ModelViewSet):
    queryset = UserProfile.objects.select_related('user', 'team').all()
    serializer_class = UserProfileSerializer
    permission_classes = [permissions.IsAuthenticated]

    @action(detail=False, methods=['get'], permission_classes=[permissions.IsAuthenticated])
    def working_experience(self, request):
        profiles = self.get_queryset()
        data = self.get_serializer(profiles, many=True).data
        return Response(data)

class WorkingExperienceAPIView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        profiles = UserProfile.objects.select_related('user', 'team').all()
        data = UserProfileSerializer(profiles, many=True).data
        return Response(data)

class RewardViewSet(viewsets.ModelViewSet):
    queryset = Reward.objects.all()
    serializer_class = RewardSerializer
    permission_classes = [permissions.IsAuthenticated]

class VoteViewSet(viewsets.ModelViewSet):
    queryset = Vote.objects.all()
    serializer_class = VoteSerializer
    permission_classes = [permissions.IsAuthenticated]
