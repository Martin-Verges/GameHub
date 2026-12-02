from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import GameLibraryViewSet, FavoriteViewSet


router = DefaultRouter()

router.register(
    'juegos',
    GameLibraryViewSet,
    basename='biblioteca'
)

router.register(
    'favoritos',
    FavoriteViewSet,
    basename='favoritos'
)

urlpatterns = [
    path('', include(router.urls)),
]
