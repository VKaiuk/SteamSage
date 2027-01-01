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
    # Load only the price fields, and lock the games so GitHub Actions can't change them meanwhile.
    games = list(
        Game.objects.select_for_update()
        .filter(steam_id__in=steam_ids)
        .only("steam_id", "is_free", "current_price", "lowest_price")
        .order_by("id")
    )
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


@transaction.atomic
def save_details(details):
    # Lock the games so Celery can't change their prices meanwhile.
    games = list(
        Game.objects.select_for_update()
        .filter(steam_id__in=details)
        .only("steam_id", "current_price", "original_price")
        .order_by("id")
    )

    for game in games:
        data = details[game.steam_id]
        game.header_image = data["header_image"]
        game.description = data["description"]
        game.is_free = data["is_free"] and not game.current_price

        if game.is_free:
            game.current_price = 0
            game.original_price = 0

    Game.objects.bulk_update(games, [
        "header_image",
        "description",
        "is_free",
        "current_price",
        "original_price",
    ])
