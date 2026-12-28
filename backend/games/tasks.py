from celery import shared_task
import logging

from django.db.models import Q
from django.utils import timezone
from datetime import timedelta

from .services.steam_api import SteamTemporaryError
from .services.price_tracker import track_game
from .models import Game

logger = logging.getLogger(__name__)

PRICE_CHECK_INTERVAL = timedelta(hours=6)
BATCH_SIZE = 20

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
    retry_backoff = 60,
    retry_backoff_max = 900,
    max_retries = 3,
    retry_jitter = True,
    rate_limit = "10/m"
)
def import_game(steam_id):
    if Game.objects.filter(
        steam_id=steam_id,
        is_tracked=True
    ).exists():
        logger.info("Game %s already tracked", steam_id)
        return

    game = track_game(steam_id)

    if not game.is_tracked:
        game.is_tracked = True
        game.save(
            update_fields=[
                "is_tracked",
                "updated_at"
            ]
        )

    logger.info("Imported game %s", game.title)


@shared_task(
    autoretry_for=(SteamTemporaryError,),
    retry_backoff = 60,
    retry_backoff_max = 900,
    max_retries = 3,
    retry_jitter = True,
    rate_limit = "10/m"
)
def refresh_game_price(steam_id):

    if not game_due_for_update().filter(
        steam_id=steam_id
    ).exists():
        logger.info("Skipping game %s: not due update", steam_id)

        return

    game = track_game(steam_id)

    logger.info("Game %s successfully tracked.", game.title)

@shared_task
def schedule_price_updates():
    games = game_due_for_update().order_by(
        "last_checked_at",
        "id"
    ).values_list(
        "steam_id",
        flat=True
    )[:BATCH_SIZE]

    steam_ids = list(games)

    for steam_id in steam_ids:
        refresh_game_price.delay(steam_id)

    logger.info(
        "Scheduled %s price update tasks",
        len(steam_ids)
    )