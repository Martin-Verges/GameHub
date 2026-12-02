from django.urls import path

from .views import RegistroView, PerfilView

urlpatterns = [
    # Registro de usuarios
    path('registro/', RegistroView.as_view(), name='registro'),

    # Perfil del usuario autenticado
    path('perfil/', PerfilView.as_view(), name='perfil'),
]
