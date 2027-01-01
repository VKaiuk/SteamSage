import time

import requests
from django.core.management.base import BaseCommand

from games.models import Game
from games.services.price_tracker import save_details
from games.services.steam_api import SteamAPIError, get_details

BATCH_SIZE = 200


class Command(BaseCommand):
    help = "Add images, descriptions and reviews to games that have no image"

    def add_arguments(self, parser):
        parser.add_argument("--all", action="store_true", help="Update every game")

    def handle(self, *args, **options):
        errors = 0
        total = 0
        last_id = 0

        all_games = Game.objects.order_by("id")

        if not options["all"]:
            all_games = all_games.filter(header_image="")

        while True:
            games = list(
                all_games.filter(id__gt=last_id).values_list("id", "steam_id")[:BATCH_SIZE]
            )

            if not games:
                break

            try:
                details = get_details([steam_id for _, steam_id in games])
            except (SteamAPIError, requests.RequestException):
                errors += 1
                if errors == 5:
                    raise
                time.sleep(60)
                continue

            save_details(details)
            errors = 0
            total += len(games)
            last_id = games[-1][0]

            if total % 10000 == 0:
                self.stdout.write(f"Updated {total} games")

            time.sleep(1.5)

        self.stdout.write(f"Done: {total} games")
