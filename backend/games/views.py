from rest_framework.response import Response
from rest_framework import filters, generics
from .models import Game, PriceHistory
from rest_framework.permissions import AllowAny
from .filters import GameFilters
from .pagination import GamePagination, PriceHistoryPagination
from django_filters.rest_framework import DjangoFilterBackend
from django.core.cache import cache
from django.db.models import F
from django.shortcuts import get_object_or_404
from redis.exceptions import RedisError
from rest_framework.views import APIView


from .services.analytics import get_game_analytics
from .serializers import GameDetailsSerializer, GameSerializer, PriceHistorySerializer

CACHE_TIMEOUT = 60 * 30

class GameListView(generics.ListAPIView):
    permission_classes = (AllowAny,)
    serializer_class = GameSerializer
    pagination_class = GamePagination

    filter_backends = [
        DjangoFilterBackend,
        filters.SearchFilter,
        filters.OrderingFilter,
    ]

    filterset_class = GameFilters
    search_fields = ["title"]
    ordering_fields = [
        "title",
        "current_price",
        "discount_percent",
        "lowest_price"
    ]

    ordering = ["title", "id"]

    def get_queryset(self):
        return Game.objects.filter(
            is_tracked=True
        ).defer("description")

class GameDetailView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, steam_id):
        game = get_object_or_404(
            Game,
            steam_id=steam_id,
            is_tracked=True
        )
        data = GameDetailsSerializer(game).data

        data["is_wishlisted"] = (
            request.user.is_authenticated
            and game.wishlist_items.filter(user=request.user).exists()
        )

        return Response(data)

class CachedGameListView(GameListView):
    authentication_classes = ()

    def list(self, request, *args, **kwargs):
        key = request.build_absolute_uri()

        try:
            data = cache.get(key)
        except RedisError:
            return super().list(request, *args, **kwargs)

        if data is None:
            data = super().list(request, *args, **kwargs).data

            try:
                cache.set(key, data, CACHE_TIMEOUT)
            except RedisError:
                pass

        return Response(data)

class GameDealsView(CachedGameListView):
    ordering = ['-discount_percent', "id"]

    def get_queryset(self):
        return super().get_queryset().filter(
            discount_percent__gt=0,
            current_price__isnull=False
        )

class HistoricalLowsView(CachedGameListView):
    ordering = ["-discount_percent", "id"]

    def get_queryset(self):
        # Compare database fields directly.
        return super().get_queryset().filter(
            current_price=F("lowest_price"),
            discount_percent__gt=0,
            current_price__isnull=False,
            is_free=False
        )

class PriceHistoryView(generics.ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = PriceHistorySerializer
    pagination_class = PriceHistoryPagination

    def get_queryset(self):
        steam_id = self.kwargs['steam_id']
        game = get_object_or_404(
            Game,
            steam_id=steam_id,
            is_tracked=True
        )

        return PriceHistory.objects.filter(game=game).order_by(
            "-recorded_at",
            "-id"
        )

class GameAnalyticsView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, steam_id):
        game = get_object_or_404(
            Game,
            steam_id=steam_id,
            is_tracked=True
        )

        analytics = get_game_analytics(game)

        return Response(analytics)
