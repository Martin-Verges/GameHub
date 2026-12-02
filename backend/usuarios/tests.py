from rest_framework.test import APITestCase
from rest_framework import status
from django.urls import reverse

from usuarios.models import Usuario


class UsuariosAPITests(APITestCase):

    def setUp(self):
        self.user = Usuario.objects.create_user(
            username='gamer_test',
            email='gamer_test@example.com',
            password='TestPassword2026!'
        )

        self.registro_url = reverse('registro')
        self.perfil_url = reverse('perfil')
        self.token_url = reverse('token_obtain_pair')

    def test_user_can_register(self):
        data = {
            'username': 'nuevo_gamer',
            'email': 'nuevo@example.com',
            'first_name': 'Nuevo',
            'last_name': 'Gamer',
            'password': 'SecurePassword2026!'
        }

        response = self.client.post(
            self.registro_url,
            data,
            format='json'
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(
            Usuario.objects.filter(username='nuevo_gamer').exists()
        )

    def test_registered_password_is_hashed(self):
        data = {
            'username': 'gamer_seguro',
            'email': 'seguro@example.com',
            'password': 'SecurePassword2026!'
        }

        response = self.client.post(
            self.registro_url,
            data,
            format='json'
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

        user = Usuario.objects.get(username='gamer_seguro')

        self.assertTrue(
            user.check_password('SecurePassword2026!')
        )

        self.assertNotEqual(
            user.password,
            'SecurePassword2026!'
        )

    def test_registration_rejects_weak_password(self):
        data = {
            'username': 'gamer_debil',
            'email': 'debil@example.com',
            'password': '123'
        }

        response = self.client.post(
            self.registro_url,
            data,
            format='json'
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_registration_rejects_duplicate_username(self):
        data = {
            'username': 'gamer_test',
            'email': 'otro@example.com',
            'password': 'SecurePassword2026!'
        }

        response = self.client.post(
            self.registro_url,
            data,
            format='json'
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_user_can_obtain_jwt_token(self):
        data = {
            'username': 'gamer_test',
            'password': 'TestPassword2026!'
        }

        response = self.client.post(
            self.token_url,
            data,
            format='json'
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('access', response.data)
        self.assertIn('refresh', response.data)

    def test_user_can_view_own_profile(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.get(self.perfil_url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['username'], 'gamer_test')

    def test_anonymous_user_cannot_view_profile(self):
        response = self.client.get(self.perfil_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

    def test_user_can_update_own_profile(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.patch(
            self.perfil_url,
            {'bio': 'Me encantan los videojuegos.'},
            format='json'
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.user.refresh_from_db()

        self.assertEqual(
            self.user.bio,
            'Me encantan los videojuegos.'
        )

    def test_user_cannot_change_username(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.patch(
            self.perfil_url,
            {'username': 'otro_nombre'},
            format='json'
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.user.refresh_from_db()

        self.assertEqual(self.user.username, 'gamer_test')
