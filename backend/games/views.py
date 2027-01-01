from django.shortcuts import render
from rest_framework.response import Response
from rest_framework import status, filters, generics
from .models import Game, PriceHistory
from rest_framework.permissions import AllowAny
from .filters import GameFilters
from .pagination import GamePagination, PriceHistoryPagination
from django_filters.rest_framework import DjangoFilterBackend
from django.db.models import F
from django.shortcuts import get_object_or_404
import requests
from redis.exceptions import RedisError
from rest_framework.views import APIView


from .services.steam_api import search_games
from .services.steam_api import SteamTemporaryError, SteamAPIError, SteamRateLimitError
from .services.analytics import get_game_analytics
from .services.game_details import get_cached_game_details
from .serializers import GameDetailsSerializer, GameSerializer, GameSearchSerializer, PriceHistorySerializer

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

class GameSteamDetailsView(APIView):
    permission_classes = [AllowAny]

    def get(self, request, steam_id):
        get_object_or_404(Game, steam_id=steam_id, is_tracked=True)

        try:
            details = get_cached_game_details(steam_id)
        except (SteamTemporaryError, requests.RequestException, RedisError):
            return Response(
                {"detail": "Game details are temporarily unavailable."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE
            )

        return Response(details)

class GameDealsView(GameListView):
    ordering = ['-discount_percent', "id"]

    def get_queryset(self):
        return super().get_queryset().filter(
            discount_percent__gt=0,
            current_price__isnull=False
        )

class HistoricalLowsView(GameListView):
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

class GameSearchView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        serializer = GameSearchSerializer(
            data=request.query_params
        )

        serializer.is_valid(raise_exception=True)
        query = serializer.validated_data["query"]

        try:
            games = search_games(query)
        except SteamRateLimitError:
            return Response(
                {"detail": "Steam rate limit reached."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE
            )
        except SteamTemporaryError:
            return Response(
                {"detail": "Steam is temporarily unavailable."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE
            )
        except (SteamAPIError, requests.RequestException):
            return Response(
                {"detail": "Unable to retrieve Steam games."},
                status=status.HTTP_502_BAD_GATEWAY
            )

        return Response(games)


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
