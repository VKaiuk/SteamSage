from rest_framework import serializers

from games.serializers import GameSerializer
from games.exceptions import import_game_or_error

from .models import WishlistItem

class WishlistItemSerializer(serializers.ModelSerializer):
    steam_id = serializers.IntegerField(
        min_value=1,
        max_value=2147483647,
        write_only=True
    )
    game = GameSerializer(read_only=True)

    class Meta:
        model = WishlistItem
        fields = ["id", "steam_id", "game", "created_at"]

    def create(self, validated_data):
        # Adds the game to the database if we don't have it yet.
        game = import_game_or_error(validated_data["steam_id"])

        item, created = WishlistItem.objects.get_or_create(
            user=validated_data["user"],
            game=game,
            defaults={
                "last_seen_price": game.current_price
            }
        )

        if not created:
            raise serializers.ValidationError(
                {"steam_id": ["This game is already in your wishlist."]}
            )

        return item
