from django.db import transaction
from django.utils import timezone

from .steam_api import get_game_details
from games.models import Game, PriceHistory


def track_game(steam_id):
    game = get_game_details(steam_id)

    return save_game(game)

@transaction.atomic
def save_game(data):
    game, created = Game.objects.get_or_create(
        steam_id=data["steam_id"],
        defaults={
            "title": data["title"]
        }
    )

    game.title = data['title']
    game.description = data['description']
    game.header_image = data['header_image']
    game.is_free = data['is_free']

    current_price = data["current_price"]
    original_price = data["original_price"]
    discount_percent = data["discount_percent"]

    if current_price is None or original_price is None:
        game.current_price = None
        game.original_price = None
        game.discount_percent = 0

        game.last_checked_at = timezone.now()
        game.save()

        return game

    price_changed = (
        created
        or game.current_price != current_price
        or game.original_price != original_price
        or game.discount_percent != discount_percent
    )

    if price_changed:
        PriceHistory.objects.create(
            game=game,
            price=current_price,
            original_price=original_price,
            discount_percent=discount_percent
        )

    if (game.lowest_price is None or current_price < game.lowest_price):
        game.lowest_price = current_price

    game.current_price = current_price
    game.original_price = original_price
    game.discount_percent = discount_percent
    game.last_checked_at = timezone.now()

    game.save()
    return game
