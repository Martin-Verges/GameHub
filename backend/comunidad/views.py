from rest_framework import viewsets
from rest_framework.permissions import (
    IsAuthenticated,
    IsAuthenticatedOrReadOnly,
    BasePermission,
)

from .models import Post, Like
from .serializers import PostSerializer, LikeSerializer


class IsPostAuthorOrReadOnly(BasePermission):
    """
    Cualquier visitante puede consultar publicaciones.
    Solo el autor puede modificar o eliminar su publicación.
    """

    def has_object_permission(self, request, view, obj):

        if request.method in ('GET', 'HEAD', 'OPTIONS'):
            return True

        return obj.user == request.user


class PostViewSet(viewsets.ModelViewSet):

    serializer_class = PostSerializer

    permission_classes = [
        IsAuthenticatedOrReadOnly,
        IsPostAuthorOrReadOnly,
    ]

    def get_queryset(self):
        return Post.objects.all().select_related(
            'user'
        ).prefetch_related('likes')

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class LikeViewSet(viewsets.ModelViewSet):

    serializer_class = LikeSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Like.objects.filter(
            user=self.request.user
        ).select_related('user', 'post')

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
