from rest_framework import serializers

from games.serializers import GameSerializer
from games.models import Game

from .models import WishlistItem


class WishlistItemSerializer(serializers.ModelSerializer):
    steam_id = serializers.SlugRelatedField(
        source="game",
        slug_field="steam_id",
        queryset=Game.objects.filter(is_tracked=True),
        write_only=True,
        error_messages={"does_not_exist": "This game is not tracked."},
    )
    game = GameSerializer(read_only=True)

    class Meta:
        model = WishlistItem
        fields = ["id", "steam_id", "game", "created_at"]

    def create(self, validated_data):
        item, created = WishlistItem.objects.get_or_create(
            **validated_data,
            defaults={
                "last_seen_price": validated_data["game"].current_price
            }
        )

        if not created:
            raise serializers.ValidationError(
                {"steam_id": ["This game is already in your wishlist."]}
            )

        return item
