from rest_framework import viewsets
from rest_framework.permissions import BasePermission

from .models import Game, Genre
from .serializers import GameSerializer, GenreSerializer


class IsAdminOrReadOnly(BasePermission):
    """
    Permite consultas públicas.
    Solo los administradores pueden modificar datos.
    """

    def has_permission(self, request, view):
        if request.method in ('GET', 'HEAD', 'OPTIONS'):
            return True

        return request.user and request.user.is_staff


class GameViewSet(viewsets.ModelViewSet):
    queryset = Game.objects.all().prefetch_related('genres')
    serializer_class = GameSerializer
    permission_classes = [IsAdminOrReadOnly]

    filterset_fields = ['genres', 'developer', 'publisher']
    search_fields = ['title', 'developer', 'publisher']
    ordering_fields = ['title', 'release_date', 'created_at']
    ordering = ['title']


class GenreViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Genre.objects.all()
    serializer_class = GenreSerializer
    permission_classes = [IsAdminOrReadOnly]