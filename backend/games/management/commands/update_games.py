import time

import requests
from django.core.management.base import BaseCommand

from games.services.price_tracker import save_prices
from games.services.steam_api import SteamAPIError, get_prices
from games.tasks import BATCH_SIZE, game_due_for_update, import_game


class Command(BaseCommand):
    help = "Import new games and update every price that is due"

    def handle(self, *args, **options):
        import_game()
        self.stdout.write("Games imported")

        errors = 0
        total = 0

        while True:
            steam_ids = list(
                game_due_for_update().order_by("id").values_list("steam_id", flat=True)[:BATCH_SIZE]
            )

            if not steam_ids:
                break

            try:
                prices = get_prices(steam_ids)
            except (SteamAPIError, requests.RequestException):
                # Steam may be busy: wait a minute, and give up after 5 errors in a row.
                errors += 1
                if errors == 5:
                    raise
                time.sleep(60)
                continue

            save_prices(steam_ids, prices)
            errors = 0
            total += len(steam_ids)

            if total % 5000 == 0:
                self.stdout.write(f"Updated {total} games")

            time.sleep(1.5)

        self.stdout.write(f"Done: {total} games")
