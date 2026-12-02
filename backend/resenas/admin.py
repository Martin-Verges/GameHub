from django.contrib import admin

from .models import Review


@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = (
        'user',
        'game',
        'rating',
        'created_at',
        'updated_at',
    )

    list_filter = (
        'rating',
        'created_at',
    )

    search_fields = (
        'user__username',
        'game__title',
        'comment',
    )

    list_select_related = ('user', 'game')
