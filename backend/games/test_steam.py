from unittest.mock import patch

from django.core.management import call_command
from django.test import TestCase

from .models import Game
from .services.steam_api import (
    SteamAPIError,
    SteamRateLimitError,
    SteamTemporaryError,
    get_details,
    get_prices,
)
from .tasks import refresh_game_price, schedule_price_updates


# Every test replaces requests.get, so nothing is sent to Steam.
@patch("games.services.steam_api.requests.get")
class SteamTests(TestCase):
    def set_response(self, get, data, status_code=200):
        get.return_value.status_code = status_code
        get.return_value.json.return_value = data

    def test_refresh_price(self, get):
        Game.objects.create(steam_id=620, title="Portal 2")
        price = {"currency": "CAD", "final": 1000, "initial": 2000, "discount_percent": 50}
        self.set_response(get, {"620": {"success": True, "data": {"price_overview": price}}})

        refresh_game_price([620])

        game = Game.objects.get(steam_id=620)
        self.assertEqual(game.current_price, 1000)
        self.assertEqual(game.original_price, 2000)

    def test_other_currencies_are_ignored(self, get):
        price = {"currency": "USD", "final": 1000, "initial": 2000, "discount_percent": 50}
        self.set_response(get, {"620": {"success": True, "data": {"price_overview": price}}})

        self.assertEqual(get_prices([620]), {620: None})

    def test_steam_errors(self, get):
        self.set_response(get, None)
        with self.assertRaises(SteamAPIError):
            get_prices([620])

        self.set_response(get, {}, status_code=429)
        with self.assertRaises(SteamRateLimitError):
            get_prices([620])

        self.set_response(get, {}, status_code=500)
        with self.assertRaises(SteamTemporaryError):
            get_prices([620])

    def test_import_games(self, get):
        apps = [{"appid": 620, "name": "Portal 2"}, {"appid": 1, "name": ""}]
        self.set_response(get, {"response": {"apps": apps}})

        call_command("import_games")

        self.assertEqual(Game.objects.get().title, "Portal 2")

    @patch("games.management.commands.update_details.time.sleep")
    def test_update_details(self, sleep, get):
        Game.objects.create(steam_id=620, title="Portal 2")
        item = {
            "appid": 620,
            "assets": {"asset_url_format": "apps/620/${FILENAME}", "header": "header.jpg"},
            "basic_info": {"short_description": "Puzzles &amp; portals"},
            "reviews": {"summary_filtered": {"review_count": 100, "percent_positive": 98}},
            "is_free": True,
        }
        self.set_response(get, {"response": {"store_items": [item]}})

        call_command("update_details")

        game = Game.objects.get(steam_id=620)
        self.assertTrue(game.header_image.endswith("apps/620/header.jpg"))
        self.assertEqual(game.description, "Puzzles & portals")
        self.assertEqual(game.review_count, 100)
        self.assertEqual(game.positive_percent, 98)
        self.assertEqual(game.current_price, 0)

    def test_game_without_an_image_is_skipped(self, get):
        self.set_response(get, {"response": {"store_items": [{"appid": 620}]}})

        self.assertEqual(get_details([620]), {})

    @patch("games.tasks.refresh_game_price.delay")
    def test_schedule_price_updates(self, delay, get):
        for steam_id in range(1, 151):
            Game.objects.create(steam_id=steam_id, title="Game")

        schedule_price_updates()

        # 150 games are split into groups of 100 and 50.
        self.assertEqual([len(call.args[0]) for call in delay.call_args_list], [100, 50])
