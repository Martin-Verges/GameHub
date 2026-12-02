from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import GameViewSet, GenreViewSet

router = DefaultRouter()
router.register('games', GameViewSet, basename='game')
router.register('genres', GenreViewSet, basename='genre')

urlpatterns = [
    path('', include(router.urls)),
]
