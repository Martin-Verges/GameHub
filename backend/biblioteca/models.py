from django.conf import settings
from django.db import models

from catalogo.models import Game


class GameLibrary(models.Model):

    STATUS_CHOICES = [
        ('pending', 'Pendiente'),
        ('playing', 'Jugando'),
        ('completed', 'Completado'),
        ('paused', 'En pausa'),
        ('dropped', 'Abandonado'),
    ]

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='game_library',
        verbose_name='Usuario'
    )

    game = models.ForeignKey(
        Game,
        on_delete=models.CASCADE,
        related_name='library_entries',
        verbose_name='Videojuego'
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='pending',
        verbose_name='Estado'
    )

    progress = models.PositiveIntegerField(
        default=0,
        verbose_name='Progreso (%)'
    )

    added_at = models.DateTimeField(
        auto_now_add=True,
        verbose_name='Fecha de incorporación'
    )

    updated_at = models.DateTimeField(
        auto_now=True,
        verbose_name='Última actualización'
    )

    class Meta:
        verbose_name = 'Videojuego en biblioteca'
        verbose_name_plural = 'Videojuegos en biblioteca'
        ordering = ['-added_at']
        constraints = [
            models.UniqueConstraint(
                fields=['user', 'game'],
                name='unique_user_game_library'
            )
        ]

    def __str__(self):
        return f'{self.user.username} - {self.game.title}'


class Favorite(models.Model):

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='favorites',
        verbose_name='Usuario'
    )

    game = models.ForeignKey(
        Game,
        on_delete=models.CASCADE,
        related_name='favorites',
        verbose_name='Videojuego'
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
        verbose_name='Fecha de incorporación'
    )

    class Meta:
        verbose_name = 'Favorito'
        verbose_name_plural = 'Favoritos'
        ordering = ['-created_at']
        constraints = [
            models.UniqueConstraint(
                fields=['user', 'game'],
                name='unique_user_game_favorite'
            )
        ]

    def __str__(self):
        return f'{self.user.username} - {self.game.title}'
