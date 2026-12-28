from rest_framework import generics
from rest_framework.permissions import IsAuthenticated

from games.pagination import GamePagination

from .models import WishlistItem
from .serializers import WishlistItemSerializer


class WishlistView(generics.ListCreateAPIView):
    permission_classes = (IsAuthenticated,)
    serializer_class = WishlistItemSerializer
    pagination_class = GamePagination

    def get_queryset(self):
        return WishlistItem.objects.filter(
            user=self.request.user
        ).select_related("game").order_by("-created_at", "-id")

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class WishlistItemView(generics.DestroyAPIView):
    permission_classes = (IsAuthenticated,)
    lookup_field = "game__steam_id"
    lookup_url_kwarg = "steam_id"

    def get_queryset(self):
        return WishlistItem.objects.filter(user=self.request.user)
