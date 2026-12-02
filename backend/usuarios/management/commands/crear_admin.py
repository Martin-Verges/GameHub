import os

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand, CommandError


class Command(BaseCommand):
    help = "Crea un superusuario usando variables de entorno."

    def handle(self, *args, **options):
        User = get_user_model()

        username = os.environ.get("ADMIN_USERNAME")
        email = os.environ.get("ADMIN_EMAIL")
        password = os.environ.get("ADMIN_PASSWORD")

        if not all([username, email, password]):
            raise CommandError(
                "Faltan ADMIN_USERNAME, ADMIN_EMAIL o ADMIN_PASSWORD."
            )

        if User.objects.filter(username=username).exists():
            self.stdout.write(
                self.style.WARNING("El administrador ya existe.")
            )
            return

        User.objects.create_superuser(
            username=username,
            email=email,
            password=password,
        )

        self.stdout.write(
            self.style.SUCCESS("Administrador creado correctamente.")
        )
