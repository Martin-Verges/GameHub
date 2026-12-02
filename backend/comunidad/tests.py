from rest_framework.test import APITestCase
from rest_framework import status
from django.urls import reverse

from usuarios.models import Usuario
from catalogo.models import Game, Genre
from comunidad.models import Post, Like


class ComunidadAPITests(APITestCase):

    def setUp(self):
        self.user = Usuario.objects.create_user(
            username='gamer_test',
            email='gamer_test@example.com',
            password='TestPassword2026!'
        )

        self.other_user = Usuario.objects.create_user(
            username='gamer_test2',
            email='gamer_test2@example.com',
            password='TestPassword2026!'
        )

        self.post = Post.objects.create(
            user=self.user,
            content='Publicación de prueba de GameHub.'
        )

        self.posts_url = reverse('publicaciones-list')
        self.likes_url = reverse('me-gusta-list')

    def test_public_posts_list(self):
        response = self.client.get(self.posts_url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['count'], 1)

    def test_authenticated_user_can_create_post(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.post(
            self.posts_url,
            {'content': 'Nueva publicación de prueba.'},
            format='json'
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['username'], 'gamer_test')

    def test_anonymous_user_cannot_create_post(self):
        response = self.client.post(
            self.posts_url,
            {'content': 'Publicación no autorizada.'},
            format='json'
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

    def test_author_can_update_post(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.patch(
            reverse('publicaciones-detail', args=[self.post.id]),
            {'content': 'Contenido actualizado.'},
            format='json'
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(
            response.data['content'],
            'Contenido actualizado.'
        )

    def test_other_user_cannot_update_post(self):
        self.client.force_authenticate(user=self.other_user)

        response = self.client.patch(
            reverse('publicaciones-detail', args=[self.post.id]),
            {'content': 'Intento de modificación.'},
            format='json'
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN
        )

    def test_other_user_cannot_delete_post(self):
        self.client.force_authenticate(user=self.other_user)

        response = self.client.delete(
            reverse('publicaciones-detail', args=[self.post.id])
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN
        )

    def test_author_can_delete_post(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.delete(
            reverse('publicaciones-detail', args=[self.post.id])
        )

        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(Post.objects.filter(id=self.post.id).exists())

    def test_user_can_like_post(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.post(
            self.likes_url,
            {'post': self.post.id},
            format='json'
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Like.objects.count(), 1)

    def test_user_cannot_like_post_twice(self):
        Like.objects.create(
            user=self.user,
            post=self.post
        )

        self.client.force_authenticate(user=self.user)

        response = self.client.post(
            self.likes_url,
            {'post': self.post.id},
            format='json'
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_users_can_like_same_post(self):
        Like.objects.create(
            user=self.user,
            post=self.post
        )

        self.client.force_authenticate(user=self.other_user)

        response = self.client.post(
            self.likes_url,
            {'post': self.post.id},
            format='json'
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Like.objects.count(), 2)

    def test_user_can_only_see_own_likes(self):
        Like.objects.create(
            user=self.user,
            post=self.post
        )

        self.client.force_authenticate(user=self.other_user)

        response = self.client.get(self.likes_url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['count'], 0)

    def test_user_can_delete_own_like(self):
        like = Like.objects.create(
            user=self.user,
            post=self.post
        )

        self.client.force_authenticate(user=self.user)

        response = self.client.delete(
            reverse('me-gusta-detail', args=[like.id])
        )

        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(Like.objects.filter(id=like.id).exists())

    def test_post_serializer_returns_likes_count(self):
        Like.objects.create(
            user=self.user,
            post=self.post
        )

        response = self.client.get(
            reverse('publicaciones-detail', args=[self.post.id])
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['likes_count'], 1)
