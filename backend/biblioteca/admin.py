from django.contrib import admin

from .models import GameLibrary, Favorite


@admin.register(GameLibrary)
class GameLibraryAdmin(admin.ModelAdmin):
    list_display = (
        'user',
        'game',
        'status',
        'progress',
        'added_at',
    )

    list_filter = ('status', 'added_at')

    search_fields = (
        'user__username',
        'game__title',
    )

    list_select_related = ('user', 'game')


@admin.register(Favorite)
class FavoriteAdmin(admin.ModelAdmin):
    list_display = (
        'user',
        'game',
        'created_at',
    )

    search_fields = (
        'user__username',
        'game__title',
    )

    list_select_related = ('user', 'game')
