from rest_framework.test import APITestCase
from rest_framework import status
from django.urls import reverse

from usuarios.models import Usuario
from catalogo.models import Game, Genre
from resenas.models import Review


class ResenasAPITests(APITestCase):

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

        self.reviews_url = reverse('resena-list')

    def test_reviews_list_is_public(self):
        Review.objects.create(
            user=self.user,
            game=self.game,
            rating=5,
            comment='Excelente videojuego.'
        )

        response = self.client.get(self.reviews_url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['count'], 1)

    def test_user_can_create_review(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.post(
            self.reviews_url,
            {
                'game': self.game.id,
                'rating': 5,
                'comment': 'Excelente videojuego.'
            },
            format='json'
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

        self.assertTrue(
            Review.objects.filter(
                user=self.user,
                game=self.game
            ).exists()
        )

    def test_anonymous_user_cannot_create_review(self):
        response = self.client.post(
            self.reviews_url,
            {
                'game': self.game.id,
                'rating': 5,
                'comment': 'Excelente videojuego.'
            },
            format='json'
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

    def test_user_cannot_create_review_with_rating_above_5(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.post(
            self.reviews_url,
            {
                'game': self.game.id,
                'rating': 8,
                'comment': 'Comentario de prueba.'
            },
            format='json'
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_user_cannot_create_review_with_rating_below_1(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.post(
            self.reviews_url,
            {
                'game': self.game.id,
                'rating': 0,
                'comment': 'Comentario de prueba.'
            },
            format='json'
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_user_cannot_create_duplicate_review(self):
        Review.objects.create(
            user=self.user,
            game=self.game,
            rating=5,
            comment='Primera reseña.'
        )

        self.client.force_authenticate(user=self.user)

        response = self.client.post(
            self.reviews_url,
            {
                'game': self.game.id,
                'rating': 4,
                'comment': 'Segunda reseña.'
            },
            format='json'
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_review_author_can_update_review(self):
        review = Review.objects.create(
            user=self.user,
            game=self.game,
            rating=4,
            comment='Buen videojuego.'
        )

        self.client.force_authenticate(user=self.user)

        response = self.client.patch(
            reverse('resena-detail', args=[review.id]),
            {
                'rating': 5,
                'comment': 'Excelente videojuego.'
            },
            format='json'
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        review.refresh_from_db()

        self.assertEqual(review.rating, 5)
        self.assertEqual(review.comment, 'Excelente videojuego.')

    def test_other_user_cannot_update_review(self):
        review = Review.objects.create(
            user=self.user,
            game=self.game,
            rating=4,
            comment='Buen videojuego.'
        )

        self.client.force_authenticate(user=self.other_user)

        response = self.client.patch(
            reverse('resena-detail', args=[review.id]),
            {
                'comment': 'Intento de modificación.'
            },
            format='json'
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN
        )

    def test_review_author_can_delete_review(self):
        review = Review.objects.create(
            user=self.user,
            game=self.game,
            rating=5,
            comment='Excelente videojuego.'
        )

        self.client.force_authenticate(user=self.user)

        response = self.client.delete(
            reverse('resena-detail', args=[review.id])
        )

        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)

        self.assertFalse(
            Review.objects.filter(id=review.id).exists()
        )

    def test_other_user_cannot_delete_review(self):
        review = Review.objects.create(
            user=self.user,
            game=self.game,
            rating=5,
            comment='Excelente videojuego.'
        )

        self.client.force_authenticate(user=self.other_user)

        response = self.client.delete(
            reverse('resena-detail', args=[review.id])
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN
        )
