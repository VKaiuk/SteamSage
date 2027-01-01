from django.core.management.base import BaseCommand

from games.services.price_tracker import save_catalogue
from games.services.steam_api import get_steam_game_list


class Command(BaseCommand):
    help = "Import new games. Celery updates their prices"

    def handle(self, *args, **options):
        last_appid = 0
        total = 0

        while True:
            apps, last_appid = get_steam_game_list(last_appid)
            save_catalogue(apps)
            total += len(apps)

            if not last_appid:
                break

        self.stdout.write(f"Imported {total} games from Steam")
