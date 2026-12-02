from django.conf import settings
from django.db import models

from catalogo.models import Game


class Review(models.Model):

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='reviews',
        verbose_name='Usuario'
    )

    game = models.ForeignKey(
        Game,
        on_delete=models.CASCADE,
        related_name='reviews',
        verbose_name='Videojuego'
    )

    rating = models.PositiveSmallIntegerField(
        verbose_name='Calificación'
    )

    comment = models.TextField(
        max_length=2000,
        verbose_name='Comentario'
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
        verbose_name='Fecha de creación'
    )

    updated_at = models.DateTimeField(
        auto_now=True,
        verbose_name='Última actualización'
    )

    class Meta:
        verbose_name = 'Reseña'
        verbose_name_plural = 'Reseñas'
        ordering = ['-created_at']
        constraints = [
            models.UniqueConstraint(
                fields=['user', 'game'],
                name='unique_user_game_review'
            )
        ]

    def __str__(self):
        return f'{self.user.username} - {self.game.title}'
