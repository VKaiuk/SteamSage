import logging
from datetime import timedelta
from itertools import batched

from celery import shared_task
from django.db.models import Q, F
from django.utils import timezone

from .models import Game
from .services.price_tracker import save_catalogue, save_prices
from .services.steam_api import SteamTemporaryError, get_steam_game_list, get_prices

logger = logging.getLogger(__name__)

# Prices are updated every 6 hours (see CELERY_BEAT_SCHEDULE), and one update takes about 2.
# This must be under 4 hours, or games checked late in one update would miss the next one.
PRICE_CHECK_INTERVAL = timedelta(hours=3)
BATCH_SIZE = 100


def game_due_for_update():
    threshold = timezone.now() - PRICE_CHECK_INTERVAL

    return Game.objects.filter(
        is_tracked=True
    ).filter(
        Q(last_checked_at__isnull=True) |
        Q(last_checked_at__lte=threshold)
    )


@shared_task(
    autoretry_for=(SteamTemporaryError,),
    retry_backoff=60,
    retry_backoff_max=900,
    max_retries=3,
    retry_jitter=True
)
def import_game():
    last_appid = 0
    total = 0

    while True:
        apps, last_appid = get_steam_game_list(last_appid)
        save_catalogue(apps)
        total += len(apps)

        if not last_appid:
            break

    logger.info("Imported %s games from Steam", total)

# A batch still waiting after 5 hours is dropped, because the next update is about to start.
@shared_task(rate_limit="20/m", expires=5 * 60 * 60)
def refresh_game_price(steam_ids):
    prices = get_prices(steam_ids)
    save_prices(steam_ids, prices)

    logger.info("Updated prices of %s games", len(steam_ids))


@shared_task
def schedule_price_updates():
    games = game_due_for_update().order_by(
        F("last_checked_at").asc(nulls_first=True),
        "id"
    ).values_list(
        "steam_id",
        flat=True
    )

    steam_ids = list(games)

    for batch in batched(steam_ids, BATCH_SIZE):
        refresh_game_price.delay(batch)

    logger.info("Scheduled price updates for %s games", len(steam_ids))