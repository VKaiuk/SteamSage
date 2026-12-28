from django.shortcuts import render
from rest_framework.response import Response
from rest_framework import status, filters, generics
from .models import Game, PriceHistory
from rest_framework.permissions import AllowAny, IsAdminUser
from .filters import GameFilters
from .pagination import GamePagination, PriceHistoryPagination
from django_filters.rest_framework import DjangoFilterBackend
from django.db.models import F
from django.shortcuts import get_object_or_404
import requests
from rest_framework.views import APIView


from .services.steam_api import search_games
from .tasks import import_game
from .services.steam_api import SteamTemporaryError, SteamAPIError, SteamRateLimitError
from .services.analytics import get_game_analytics
from .serializers import GameDetailsSerializer, GameSerializer, GameSearchSerializer, GameTrackSerializer, PriceHistorySerializer
# Create your views here.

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

class GameDetailView(generics.RetrieveAPIView):
    permission_classes = [AllowAny]
    serializer_class = GameDetailsSerializer

    queryset =  Game.objects.filter(
        is_tracked = True
    )
    lookup_field = "steam_id"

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

        return PriceHistory.objects.filter(
            game=game
        ).order_by(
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


class GameTrackView(APIView):
    permission_classes = [IsAdminUser]

    def post(self, request):
        serializer = GameTrackSerializer(
            data=request.data
        )
        serializer.is_valid(raise_exception=True)
        steam_id = serializer.validated_data["steam_id"]

        if Game.objects.filter(
            steam_id=steam_id,
            is_tracked=True
        ).exists():
            return Response(
                {"detail": "Game is already tracked."},
                status=status.HTTP_409_CONFLICT
            )

        try:
            task = import_game.delay(steam_id)
        except Exception:
            return Response(
                {"detail": "Task queue is unavailable."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE
            )
        return Response(
            {
                "detail": "Game import has been queued.",
                "steam_id": steam_id,
                "task_id": task.id,
            },
            status=status.HTTP_202_ACCEPTED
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
