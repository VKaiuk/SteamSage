from celery import shared_task
from django.conf import settings
from django.core.mail import send_mail

from core.models import User

from .models import WishlistItem


@shared_task
def send_price_drop_digests():
    users = User.objects.filter(is_active=True, wishlist_items__isnull=False).distinct()

    for user in users:
        send_price_drop_email.delay(user.id)


@shared_task(autoretry_for=(OSError,), retry_backoff=60, max_retries=3)
def send_price_drop_email(user_id):
    user = User.objects.get(id=user_id)
    items = list(
        user.wishlist_items.filter(game__current_price__isnull=False).select_related("game")
    )

    drops = []

    for item in items:
        old_price = item.last_seen_price
        new_price = item.game.current_price

        if old_price is not None and new_price < old_price:
            price = f"CA${new_price / 100:.2f}" if new_price else "Free"
            drops.append(
                f"{item.game.title}: {price} (was CA${old_price / 100:.2f})\n"
                f"{settings.FRONTEND_URL}/games/{item.game.steam_id}"
            )

        item.last_seen_price = new_price

    if drops and user.email_notifications:
        if len(drops) == 1:
            subject = "A game on your wishlist dropped in price"
            intro = "A game on your wishlist is cheaper now:"
        else:
            subject = f"{len(drops)} games on your wishlist dropped in price"
            intro = "These games on your wishlist are cheaper now:"

        games = "\n\n".join(drops)

        send_mail(
            subject=subject,
            message=(
                f"Hi {user.username}!\n\n{intro}\n\n{games}\n\n"
                "You're getting this email because you have a wishlist on SteamSage.\n"
                f"Turn off these emails: {settings.FRONTEND_URL}/wishlist"
            ),
            from_email=None,
            recipient_list=[user.email]
        )

    WishlistItem.objects.bulk_update(items, ["last_seen_price"])
