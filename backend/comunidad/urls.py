from django.urls import path, include
from rest_framework.routers import DefaultRouter

from .views import PostViewSet, LikeViewSet


router = DefaultRouter()

router.register(
    'publicaciones',
    PostViewSet,
    basename='publicaciones'
)

router.register(
    'me-gusta',
    LikeViewSet,
    basename='me-gusta'
)

urlpatterns = [
    path('', include(router.urls)),
]
