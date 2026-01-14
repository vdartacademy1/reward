from rest_framework import routers
from django.urls import path, include
from .views import (
    TeamViewSet,
    UserViewSet,
    UserProfileViewSet,
    RewardViewSet,
    VoteViewSet,
    WorkingExperienceAPIView,
)

router = routers.DefaultRouter()
router.register(r'teams', TeamViewSet)
router.register(r'users', UserViewSet)
router.register(r'profiles', UserProfileViewSet)
router.register(r'rewards', RewardViewSet)
router.register(r'votes', VoteViewSet)

urlpatterns = [
    path('', include(router.urls)),
    path('working-experience/', WorkingExperienceAPIView.as_view(), name='working-experience'),
]
