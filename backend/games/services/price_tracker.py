from django.db import transaction
from django.utils import timezone

from games.models import Game, PriceHistory


@transaction.atomic
def save_catalogue(apps):
    games = []

    for app in apps:
        if app.get("name"):
            games.append(Game(steam_id=app["appid"], title=app["name"][:255]))

    Game.objects.bulk_create(games, batch_size=1000, ignore_conflicts=True)


@transaction.atomic
def save_prices(steam_ids, prices):
    games = list(Game.objects.filter(steam_id__in=steam_ids))
    history = []

    for game in games:
        price = prices[game.steam_id]
        game.last_checked_at = timezone.now()

        if price is None:
            game.current_price = 0 if game.is_free else None
            game.original_price = game.current_price
            game.discount_percent = 0
            continue

        if game.current_price != price["current_price"]:
            history.append(PriceHistory(
                game=game,
                price=price["current_price"],
                original_price=price["original_price"],
                discount_percent=price["discount_percent"]
            ))

        if game.lowest_price is None or price["current_price"] < game.lowest_price:
            game.lowest_price = price["current_price"]

        game.is_free = False
        game.current_price = price["current_price"]
        game.original_price = price["original_price"]
        game.discount_percent = price["discount_percent"]

    PriceHistory.objects.bulk_create(history)
    Game.objects.bulk_update(games, [
        "is_free",
        "current_price",
        "original_price",
        "lowest_price",
        "discount_percent",
        "last_checked_at",
    ])