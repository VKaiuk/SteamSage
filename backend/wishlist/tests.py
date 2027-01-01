from unittest.mock import patch

from django.core import mail
from rest_framework.test import APITestCase

from core.models import User
from games.models import Game

from .tasks import send_price_drop_digests, send_price_drop_email


class WishlistTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user("anna", "anna@example.com", "Str0ngPhrase99")
        self.game = Game.objects.create(steam_id=620, title="Portal 2", current_price=2000)

        self.client.force_authenticate(self.user)
        self.client.post("/api/v1/wishlist/", {"steam_id": 620})

    def drop_price(self):
        self.game.current_price = 1000
        self.game.save()

    def test_add_and_remove_game(self):
        self.assertEqual(self.user.wishlist_items.count(), 1)

        self.client.delete("/api/v1/wishlist/620/")
        self.assertEqual(self.user.wishlist_items.count(), 0)

    def test_same_game_cannot_be_added_twice(self):
        response = self.client.post("/api/v1/wishlist/", {"steam_id": 620})

        self.assertEqual(response.status_code, 400)
        self.assertEqual(self.user.wishlist_items.count(), 1)

    def test_wishlist_shows_games(self):
        response = self.client.get("/api/v1/wishlist/")

        self.assertEqual(response.data["results"][0]["game"]["title"], "Portal 2")

    def test_price_drop_sends_one_email(self):
        self.drop_price()
        send_price_drop_email(self.user.id)
        send_price_drop_email(self.user.id)

        self.assertEqual(len(mail.outbox), 1)
        self.assertIn("Portal 2: CA$10.00 (was CA$20.00)", mail.outbox[0].body)

    def test_no_email_when_turned_off(self):
        self.client.patch("/api/v1/user-info/", {"email_notifications": False})
        self.drop_price()
        send_price_drop_email(self.user.id)

        self.assertEqual(len(mail.outbox), 0)

    @patch("wishlist.tasks.send_price_drop_email.delay")
    def test_only_users_with_a_wishlist_get_emails(self, delay):
        User.objects.create_user("other", "other@example.com", "Str0ngPhrase99")
        send_price_drop_digests()

        delay.assert_called_once_with(self.user.id)
