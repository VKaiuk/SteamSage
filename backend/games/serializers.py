from rest_framework import serializers
from .models import Game, PriceHistory


class GameSerializer(serializers.ModelSerializer):
    class Meta:
        model = Game
        fields = [
            "id",
            "steam_id",
            "title",
            "description",
            "header_image",
            "is_free",
            "current_price",
            "original_price",
            "lowest_price",
            "discount_percent",
            "currency",
        ]

class GameDetailsSerializer(serializers.ModelSerializer):
    class Meta:
        model = Game
        fields = [
            "id",
            "steam_id",
            "title",
            "description",
            "header_image",
            "is_free",
            "current_price",
            "original_price",
            "lowest_price",
            "discount_percent",
            "currency",
            "is_tracked",
            "last_checked_at",
            "created_at",
            "updated_at",
        ]

class PriceHistorySerializer(serializers.ModelSerializer):
    class Meta:
        model = PriceHistory
        fields = [
            "price",
            "original_price",
            "discount_percent",
            "recorded_at"
        ]

class GameTrackSerializer(serializers.Serializer):
    steam_id = serializers.IntegerField(
        min_value=1,
        max_value=2147483647
    )

class GameSearchSerializer(serializers.Serializer):
    query = serializers.CharField(
        min_length=1,
        max_length=100
    )
