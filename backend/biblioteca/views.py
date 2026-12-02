from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated

from .models import GameLibrary, Favorite
from .serializers import GameLibrarySerializer, FavoriteSerializer


class GameLibraryViewSet(viewsets.ModelViewSet):
    serializer_class = GameLibrarySerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return GameLibrary.objects.filter(
            user=self.request.user
        ).select_related('game')

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class FavoriteViewSet(viewsets.ModelViewSet):
    serializer_class = FavoriteSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Favorite.objects.filter(
            user=self.request.user
        ).select_related('game')

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
