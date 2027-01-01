from django.core.cache import cache
from django.test import override_settings
from rest_framework.test import APITestCase

from .models import Game, PriceHistory
from .services.price_tracker import save_prices

FULL_PRICE = {"current_price": 2000, "original_price": 2000, "discount_percent": 0}
SALE_PRICE = {"current_price": 1000, "original_price": 2000, "discount_percent": 50}

# Tests use memory instead of Redis.
TEST_CACHE = {"default": {"BACKEND": "django.core.cache.backends.locmem.LocMemCache"}}


@override_settings(CACHES=TEST_CACHE)
class GameTests(APITestCase):
    def setUp(self):
        cache.clear()
        self.game = Game.objects.create(steam_id=620, title="Portal 2")

    def test_same_price_is_recorded_once(self):
        save_prices([620], {620: FULL_PRICE})
        save_prices([620], {620: FULL_PRICE})

        self.assertEqual(PriceHistory.objects.count(), 1)

    def test_lowest_price_stays_after_sale(self):
        save_prices([620], {620: SALE_PRICE})
        save_prices([620], {620: FULL_PRICE})

        self.game.refresh_from_db()
        self.assertEqual(self.game.current_price, 2000)
        self.assertEqual(self.game.lowest_price, 1000)

    def test_search(self):
        Game.objects.create(steam_id=105600, title="Terraria")
        response = self.client.get("/api/v1/games/?search=portal")

        self.assertEqual(response.data["count"], 1)
        self.assertEqual(response.data["results"][0]["title"], "Portal 2")

    def test_game_without_a_price(self):
        save_prices([620], {620: FULL_PRICE})
        save_prices([620], {620: None})

        self.game.refresh_from_db()
        self.assertIsNone(self.game.current_price)

    def test_deals_and_historical_lows(self):
        Game.objects.create(steam_id=105600, title="Terraria")
        save_prices([620, 105600], {620: FULL_PRICE, 105600: SALE_PRICE})

        for url in ["/api/v1/games/deals/", "/api/v1/games/historical-lows/"]:
            response = self.client.get(url)

            self.assertEqual(response.data["count"], 1)
            self.assertEqual(response.data["results"][0]["title"], "Terraria")

    def test_deals_are_cached(self):
        save_prices([620], {620: SALE_PRICE})
        self.client.get("/api/v1/games/deals/")
        save_prices([620], {620: FULL_PRICE})

        response = self.client.get("/api/v1/games/deals/")
        self.assertEqual(response.data["count"], 1)

    def test_game_page(self):
        response = self.client.get("/api/v1/games/620/")

        self.assertEqual(response.data["title"], "Portal 2")
        self.assertFalse(response.data["is_wishlisted"])

    def test_unknown_game(self):
        response = self.client.get("/api/v1/games/1/")

        self.assertEqual(response.status_code, 404)

    def test_price_history_and_stats(self):
        save_prices([620], {620: FULL_PRICE})
        save_prices([620], {620: SALE_PRICE})

        history = self.client.get("/api/v1/games/620/history/").data
        self.assertEqual([record["price"] for record in history["results"]], [1000, 2000])

        stats = self.client.get("/api/v1/games/620/analytics/").data
        self.assertEqual(stats["lowest_recorded_price"], 1000)
        self.assertEqual(stats["highest_recorded_price"], 2000)
        self.assertEqual(stats["savings"], 1000)
        self.assertTrue(stats["is_at_historical_low"])
