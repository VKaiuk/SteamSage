from .models import Game
from django_filters import rest_framework as filters


class GameFilters(filters.FilterSet):
    min_price = filters.NumberFilter(
        field_name="current_price",
        lookup_expr="gte",
        min_value=0
    )

    max_price = filters.NumberFilter(
        field_name="current_price",
        lookup_expr="lte",
        min_value=0
    )

    min_discount = filters.NumberFilter(
        field_name="discount_percent",
        lookup_expr="gte",
        min_value=0,
        max_value=100
    )

    is_free = filters.BooleanFilter()

    class Meta:
        model = Game
        fields = ["is_free"]
