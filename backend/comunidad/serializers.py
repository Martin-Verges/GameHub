from rest_framework import serializers

from .models import Post, Like


class PostSerializer(serializers.ModelSerializer):

    username = serializers.CharField(
        source='user.username',
        read_only=True
    )

    likes_count = serializers.IntegerField(
        source='likes.count',
        read_only=True
    )

    is_liked = serializers.SerializerMethodField()

    def get_is_liked(self, obj):
        request = self.context.get('request')

        if not request or not request.user.is_authenticated:
            return False

        return obj.likes.filter(
            user=request.user
        ).exists()

    class Meta:
        model = Post

        fields = [
            'id',
            'user',
            'username',
            'content',
            'likes_count',
            'is_liked',
            'created_at',
            'updated_at',
        ]

        read_only_fields = [
            'id',
            'user',
            'username',
            'likes_count',
            'is_liked',
            'created_at',
            'updated_at',
        ]


class LikeSerializer(serializers.ModelSerializer):

    username = serializers.CharField(
        source='user.username',
        read_only=True
    )

    class Meta:
        model = Like

        fields = [
            'id',
            'user',
            'username',
            'post',
            'created_at',
        ]

        read_only_fields = [
            'id',
            'user',
            'username',
            'created_at',
        ]

    def validate_post(self, value):
        user = self.context['request'].user

        if Like.objects.filter(
            user=user,
            post=value
        ).exists():
            raise serializers.ValidationError(
                "Ya has dado me gusta a esta publicación."
            )

        return value
