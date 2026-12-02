from rest_framework import serializers

from .models import GameLibrary, Favorite


class GameLibrarySerializer(serializers.ModelSerializer):
    game_title = serializers.CharField(
        source='game.title',
        read_only=True
    )

    class Meta:
        model = GameLibrary
        fields = [
            'id',
            'game',
            'game_title',
            'status',
            'progress',
            'added_at',
            'updated_at',
        ]
        read_only_fields = [
            'id',
            'added_at',
            'updated_at',
        ]

    def validate_game(self, value):
        user = self.context['request'].user

        queryset = GameLibrary.objects.filter(
            user=user,
            game=value
        )

        if self.instance:
            queryset = queryset.exclude(pk=self.instance.pk)

        if queryset.exists():
            raise serializers.ValidationError(
                "Este videojuego ya está en tu biblioteca."
            )

        return value

    def validate_progress(self, value):
        if value > 100:
            raise serializers.ValidationError(
                "El progreso no puede superar el 100%."
            )

        return value


class FavoriteSerializer(serializers.ModelSerializer):
    game_title = serializers.CharField(
        source='game.title',
        read_only=True
    )

    class Meta:
        model = Favorite
        fields = [
            'id',
            'game',
            'game_title',
            'created_at',
        ]
        read_only_fields = ['id', 'created_at']

    def validate_game(self, value):
        user = self.context['request'].user

        if Favorite.objects.filter(
            user=user,
            game=value
        ).exists():
            raise serializers.ValidationError(
                "Este videojuego ya está en tus favoritos."
            )

        return value
