from rest_framework import serializers
from .models import Game, Genre


class GenreSerializer(serializers.ModelSerializer):
    class Meta:
        model = Genre
        fields = ['id', 'name', 'slug', 'description']


class GameSerializer(serializers.ModelSerializer):
    genres = serializers.PrimaryKeyRelatedField(
        queryset=Genre.objects.all(),
        many=True
    )

    class Meta:
        model = Game
        fields = [
            'id',
            'title',
            'slug',
            'description',
            'developer',
            'publisher',
            'release_date',
            'cover',
            'platforms',
            'genres',
            'created_at',
            'updated_at',
        ]

    def to_representation(self, instance):
        representation = super().to_representation(instance)

        representation['genres'] = GenreSerializer(
            instance.genres.all(),
            many=True
        ).data

        return representation