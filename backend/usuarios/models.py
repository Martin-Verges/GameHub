from django.contrib.auth.models import AbstractUser
from django.db import models


class Usuario(AbstractUser):
    bio = models.TextField(
        blank=True,
        max_length=500,
        verbose_name="Biografía"
    )

    avatar = models.ImageField(
        upload_to="avatars/",
        blank=True,
        null=True,
        verbose_name="Avatar"
    )

    class Meta:
        verbose_name = "Usuario"
        verbose_name_plural = "Usuarios"

    def __str__(self):
        return self.username