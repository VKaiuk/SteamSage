from django.db import transaction
from django.utils import timezone

from games.models import Game, PriceHistory


@transaction.atomic
def save_catalogue(apps):
    for app in apps:
        if app.get("name"):
            Game.objects.get_or_create(
                steam_id=app["appid"],
                defaults={"title": app["name"][:255]}
            )


@transaction.atomic
def save_prices(steam_ids, prices):
    for game in Game.objects.filter(steam_id__in=steam_ids):
        price = prices[game.steam_id]
        game.last_checked_at = timezone.now()

        if price is None:
            game.current_price = 0 if game.is_free else None
            game.original_price = game.current_price
            game.discount_percent = 0
            game.save()
            continue

        if game.current_price != price["current_price"]:
            PriceHistory.objects.create(
                game=game,
                price=price["current_price"],
                original_price=price["original_price"],
                discount_percent=price["discount_percent"]
            )

        if game.lowest_price is None or price["current_price"] < game.lowest_price:
            game.lowest_price = price["current_price"]

        game.is_free = False
        game.current_price = price["current_price"]
        game.original_price = price["original_price"]
        game.discount_percent = price["discount_percent"]
        game.save()
