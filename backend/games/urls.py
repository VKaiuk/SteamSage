from django.urls import path
from . import views

urlpatterns = [
    path("", views.GameListView.as_view()),
    path("deals/", views.GameDealsView.as_view()),
    path("historical-lows/", views.HistoricalLowsView.as_view()),
    path("search/", views.GameSearchView.as_view()),
    path("<int:steam_id>/", views.GameDetailView.as_view()),
    path("<int:steam_id>/steam-details/", views.GameSteamDetailsView.as_view()),
    path("<int:steam_id>/history/", views.PriceHistoryView.as_view()),
    path("<int:steam_id>/analytics/", views.GameAnalyticsView.as_view()),
]