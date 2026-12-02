from rest_framework.test import APITestCase
from rest_framework import status
from django.urls import reverse

from usuarios.models import Usuario
from catalogo.models import Game, Genre


class CatalogoAPITests(APITestCase):

    def setUp(self):
        self.admin = Usuario.objects.create_user(
            username='admin_test',
            email='admin@example.com',
            password='AdminPassword2026!',
            is_staff=True
        )

        self.user = Usuario.objects.create_user(
            username='gamer_test',
            email='gamer@example.com',
            password='GamerPassword2026!'
        )

        self.genre = Genre.objects.create(
            name='Adventure',
            slug='adventure',
            description='Juegos de aventura.'
        )

        self.game = Game.objects.create(
            title='Minecraft',
            slug='minecraft',
            description='Juego de exploración y construcción.',
            developer='Mojang'
        )

        self.game.genres.add(self.genre)

        self.games_url = reverse('game-list')
        self.genres_url = reverse('genre-list')

    def test_games_list_is_public(self):
        response = self.client.get(self.games_url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['count'], 1)

    def test_game_detail_is_public(self):
        response = self.client.get(
            reverse('game-detail', args=[self.game.id])
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['title'], 'Minecraft')

    def test_genres_list_is_public(self):
        response = self.client.get(self.genres_url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['count'], 1)

    def test_anonymous_user_cannot_create_game(self):
        data = {
            'title': 'Terraria',
            'slug': 'terraria',
            'description': 'Juego de aventuras.',
            'developer': 'Re-Logic',
            'genres': [self.genre.id]
        }

        response = self.client.post(
            self.games_url,
            data,
            format='json'
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

    def test_regular_user_cannot_create_game(self):
        self.client.force_authenticate(user=self.user)

        data = {
            'title': 'Terraria',
            'slug': 'terraria',
            'description': 'Juego de aventuras.',
            'developer': 'Re-Logic',
            'genres': [self.genre.id]
        }

        response = self.client.post(
            self.games_url,
            data,
            format='json'
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN
        )

    def test_admin_can_create_game(self):
        self.client.force_authenticate(user=self.admin)

        data = {
            'title': 'Terraria',
            'slug': 'terraria',
            'description': 'Juego de aventuras.',
            'developer': 'Re-Logic',
            'genres': [self.genre.id]
        }

        response = self.client.post(
            self.games_url,
            data,
            format='json'
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(
            Game.objects.filter(slug='terraria').exists()
        )

    def test_admin_can_update_game(self):
        self.client.force_authenticate(user=self.admin)

        response = self.client.patch(
            reverse('game-detail', args=[self.game.id]),
            {'developer': 'Mojang Studios'},
            format='json'
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.game.refresh_from_db()
        self.assertEqual(self.game.developer, 'Mojang Studios')

    def test_regular_user_cannot_update_game(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.patch(
            reverse('game-detail', args=[self.game.id]),
            {'developer': 'Otro desarrollador'},
            format='json'
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN
        )

    def test_admin_can_delete_game(self):
        self.client.force_authenticate(user=self.admin)

        response = self.client.delete(
            reverse('game-detail', args=[self.game.id])
        )

        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(
            Game.objects.filter(id=self.game.id).exists()
        )

    def test_search_games_by_title(self):
        response = self.client.get(
            self.games_url,
            {'search': 'Minecraft'}
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['count'], 1)

    def test_filter_games_by_developer(self):
        response = self.client.get(
            self.games_url,
            {'developer': 'Mojang'}
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['count'], 1)

    def test_filter_games_by_genre(self):
        response = self.client.get(
            self.games_url,
            {'genres': self.genre.id}
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['count'], 1)

    def test_game_response_includes_genre_details(self):
        response = self.client.get(
            reverse('game-detail', args=[self.game.id])
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(
            response.data['genres'][0]['name'],
            'Adventure'
        )
