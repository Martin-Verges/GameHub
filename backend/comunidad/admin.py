from django.contrib import admin

from .models import Post, Like


@admin.register(Post)
class PostAdmin(admin.ModelAdmin):

    list_display = (
        'user',
        'content',
        'created_at',
        'updated_at',
    )

    list_filter = (
        'created_at',
    )

    search_fields = (
        'user__username',
        'content',
    )

    list_select_related = ('user',)


@admin.register(Like)
class LikeAdmin(admin.ModelAdmin):

    list_display = (
        'user',
        'post',
        'created_at',
    )

    list_filter = (
        'created_at',
    )

    search_fields = (
        'user__username',
        'post__content',
    )

    list_select_related = ('user', 'post')
