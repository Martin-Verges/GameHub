from django.contrib import admin
from .models import Game, Genre


@admin.register(Genre)
class GenreAdmin(admin.ModelAdmin):
    list_display = ("name", "slug")
    search_fields = ("name",)
    prepopulated_fields = {"slug": ("name",)}


@admin.register(Game)
class GameAdmin(admin.ModelAdmin):
    list_display = ("title", "developer", "publisher", "release_date")
    search_fields = ("title", "developer", "publisher")
    list_filter = ("genres",)
    prepopulated_fields = {"slug": ("title",)}
    filter_horizontal = ("genres",)