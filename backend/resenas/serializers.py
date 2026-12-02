from rest_framework import serializers

from .models import Review


class ReviewSerializer(serializers.ModelSerializer):
    username = serializers.CharField(
        source='user.username',
        read_only=True
    )

    game_title = serializers.CharField(
        source='game.title',
        read_only=True
    )

    class Meta:
        model = Review
        fields = [
            'id',
            'user',
            'username',
            'game',
            'game_title',
            'rating',
            'comment',
            'created_at',
            'updated_at',
        ]

        read_only_fields = [
            'id',
            'user',
            'username',
            'game_title',
            'created_at',
            'updated_at',
        ]

    def validate_rating(self, value):
        if value < 1 or value > 5:
            raise serializers.ValidationError(
                "La calificación debe estar entre 1 y 5."
            )

        return value

    def validate_game(self, value):
        user = self.context['request'].user

        queryset = Review.objects.filter(
            user=user,
            game=value
        )

        if self.instance:
            queryset = queryset.exclude(pk=self.instance.pk)

        if queryset.exists():
            raise serializers.ValidationError(
                "Ya has publicado una reseña para este videojuego."
            )

        return value
