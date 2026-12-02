from django.db import models


class Genre(models.Model):
    name = models.CharField(
        max_length=100,
        unique=True,
        verbose_name="Nombre"
    )

    slug = models.SlugField(
        max_length=120,
        unique=True,
        verbose_name="Slug"
    )

    description = models.TextField(
        blank=True,
        verbose_name="Descripción"
    )

    class Meta:
        verbose_name = "Género"
        verbose_name_plural = "Géneros"
        ordering = ["name"]

    def __str__(self):
        return self.name


class Game(models.Model):
    title = models.CharField(
        max_length=200,
        verbose_name="Título"
    )

    slug = models.SlugField(
        max_length=220,
        unique=True,
        verbose_name="Slug"
    )

    description = models.TextField(
        verbose_name="Descripción"
    )

    developer = models.CharField(
        max_length=150,
        blank=True,
        verbose_name="Desarrollador"
    )

    publisher = models.CharField(
        max_length=150,
        blank=True,
        verbose_name="Distribuidor"
    )

    release_date = models.DateField(
        null=True,
        blank=True,
        verbose_name="Fecha de lanzamiento"
    )

    cover = models.ImageField(
        upload_to="games/covers/",
        null=True,
        blank=True,
        verbose_name="Portada"
    )

    platforms = models.JSONField(
        default=list,
        blank=True,
        verbose_name="Plataformas"
    )

    genres = models.ManyToManyField(
        Genre,
        related_name="games",
        verbose_name="Géneros"
    )

    created_at = models.DateTimeField(
        auto_now_add=True,
        verbose_name="Fecha de creación"
    )

    updated_at = models.DateTimeField(
        auto_now=True,
        verbose_name="Última actualización"
    )

    class Meta:
        verbose_name = "Videojuego"
        verbose_name_plural = "Videojuegos"
        ordering = ["title"]

    def __str__(self):
        return self.title