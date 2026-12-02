from rest_framework.test import APITestCase
from rest_framework import status
from django.urls import reverse

from usuarios.models import Usuario
from catalogo.models import Game, Genre
from biblioteca.models import GameLibrary, Favorite


class BibliotecaAPITests(APITestCase):

    def setUp(self):
        self.user = Usuario.objects.create_user(
            username='gamer_test',
            email='gamer@example.com',
            password='TestPassword2026!'
        )

        self.other_user = Usuario.objects.create_user(
            username='gamer_test2',
            email='gamer2@example.com',
            password='TestPassword2026!'
        )

        self.genre = Genre.objects.create(
            name='Adventure',
            slug='adventure'
        )

        self.game = Game.objects.create(
            title='Minecraft',
            slug='minecraft',
            description='Juego de exploración y construcción.',
            developer='Mojang'
        )

        self.game.genres.add(self.genre)

        self.library_url = reverse('biblioteca-list')
        self.favorites_url = reverse('favoritos-list')

    def test_anonymous_user_cannot_view_library(self):
        response = self.client.get(self.library_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

    def test_user_can_add_game_to_library(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.post(
            self.library_url,
            {
                'game': self.game.id,
                'status': 'playing',
                'progress': 25
            },
            format='json'
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

        self.assertTrue(
            GameLibrary.objects.filter(
                user=self.user,
                game=self.game
            ).exists()
        )

    def test_user_can_view_own_library(self):
        GameLibrary.objects.create(
            user=self.user,
            game=self.game,
            status='playing',
            progress=50
        )

        self.client.force_authenticate(user=self.user)

        response = self.client.get(self.library_url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['count'], 1)

    def test_user_cannot_view_another_users_library(self):
        GameLibrary.objects.create(
            user=self.other_user,
            game=self.game
        )

        self.client.force_authenticate(user=self.user)

        response = self.client.get(self.library_url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['count'], 0)

    def test_user_cannot_add_duplicate_game(self):
        GameLibrary.objects.create(
            user=self.user,
            game=self.game
        )

        self.client.force_authenticate(user=self.user)

        response = self.client.post(
            self.library_url,
            {
                'game': self.game.id,
                'status': 'playing',
                'progress': 10
            },
            format='json'
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_user_cannot_set_progress_above_100(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.post(
            self.library_url,
            {
                'game': self.game.id,
                'status': 'playing',
                'progress': 150
            },
            format='json'
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_user_can_update_library_entry(self):
        entry = GameLibrary.objects.create(
            user=self.user,
            game=self.game,
            status='playing',
            progress=25
        )

        self.client.force_authenticate(user=self.user)

        response = self.client.patch(
            reverse('biblioteca-detail', args=[entry.id]),
            {
                'status': 'completed',
                'progress': 100
            },
            format='json'
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        entry.refresh_from_db()

        self.assertEqual(entry.status, 'completed')
        self.assertEqual(entry.progress, 100)

    def test_user_can_add_favorite(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.post(
            self.favorites_url,
            {'game': self.game.id},
            format='json'
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

        self.assertTrue(
            Favorite.objects.filter(
                user=self.user,
                game=self.game
            ).exists()
        )

    def test_user_cannot_add_duplicate_favorite(self):
        Favorite.objects.create(
            user=self.user,
            game=self.game
        )

        self.client.force_authenticate(user=self.user)

        response = self.client.post(
            self.favorites_url,
            {'game': self.game.id},
            format='json'
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_user_can_only_view_own_favorites(self):
        Favorite.objects.create(
            user=self.other_user,
            game=self.game
        )

        self.client.force_authenticate(user=self.user)

        response = self.client.get(self.favorites_url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['count'], 0)

    def test_user_can_delete_own_favorite(self):
        favorite = Favorite.objects.create(
            user=self.user,
            game=self.game
        )

        self.client.force_authenticate(user=self.user)

        response = self.client.delete(
            reverse('favoritos-detail', args=[favorite.id])
        )

        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)

        self.assertFalse(
            Favorite.objects.filter(id=favorite.id).exists()
        )
