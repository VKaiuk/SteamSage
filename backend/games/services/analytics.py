from django.db.models import Max, Min, Count

from games.models import PriceHistory


def get_game_analytics(game):
    history = PriceHistory.objects.filter(game=game)

    stats = history.aggregate(
        lowest_recorded_price=Min("price"),
        highest_recorded_price=Max("price"),
        highest_recorded_discount=Max("discount_percent"),
        total_records=Count("id")
    )

    current_price = game.current_price
    original_price = game.original_price
    current_discount = game.discount_percent

    savings = None
    if (current_price is not None and original_price is not None):
        savings = original_price - current_price


    return {
        "steam_id": game.steam_id,
        "title": game.title,
        "description": game.description,

        "current_price": current_price,
        "original_price": original_price,
        "current_discount": current_discount,

        "lowest_recorded_price": stats["lowest_recorded_price"],
        "highest_recorded_price": stats["highest_recorded_price"],
        "highest_recorded_discount": stats["highest_recorded_discount"],
        "total_records": stats["total_records"],
        "savings": savings,

        "is_at_historical_low": (
            current_price is not None
            and current_discount > 0
            and current_price == stats["lowest_recorded_price"]
        )
    }