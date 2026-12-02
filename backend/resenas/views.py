from rest_framework import viewsets
from rest_framework.permissions import (
    IsAuthenticatedOrReadOnly,
    BasePermission,
)

from .models import Review
from .serializers import ReviewSerializer


class IsReviewAuthorOrReadOnly(BasePermission):
    """
    Cualquier visitante puede consultar reseñas.
    Solo el autor puede modificar o eliminar su reseña.
    """

    def has_object_permission(self, request, view, obj):
        if request.method in ('GET', 'HEAD', 'OPTIONS'):
            return True

        return obj.user == request.user


class ReviewViewSet(viewsets.ModelViewSet):
    serializer_class = ReviewSerializer

    permission_classes = [
        IsAuthenticatedOrReadOnly,
        IsReviewAuthorOrReadOnly,
    ]

    def get_queryset(self):
        return Review.objects.all().select_related(
            'user',
            'game'
        )

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
