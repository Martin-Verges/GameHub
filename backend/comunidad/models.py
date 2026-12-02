from django.conf import settings
from django.db import models


class Post(models.Model):

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='posts',
        verbose_name='Usuario'
    )

    content = models.TextField(
        max_length=2000,
        verbose_name='Contenido'
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
        verbose_name='Fecha de publicación'
    )

    updated_at = models.DateTimeField(
        auto_now=True,
        verbose_name='Última actualización'
    )

    class Meta:
        verbose_name = 'Publicación'
        verbose_name_plural = 'Publicaciones'
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.user.username} - {self.content[:50]}'


class Like(models.Model):

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='post_likes',
        verbose_name='Usuario'
    )

    post = models.ForeignKey(
        Post,
        on_delete=models.CASCADE,
        related_name='likes',
        verbose_name='Publicación'
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
        verbose_name='Fecha del me gusta'
    )

    class Meta:
        verbose_name = 'Me gusta'
        verbose_name_plural = 'Me gusta'
        ordering = ['-created_at']

        constraints = [
            models.UniqueConstraint(
                fields=['user', 'post'],
                name='unique_user_post_like'
            )
        ]

    def __str__(self):
        return f'{self.user.username} - Publicación {self.post.id}'
