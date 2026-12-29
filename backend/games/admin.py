from django.contrib import admin

from .models import Game, PriceHistory


admin.site.register(Game)
admin.site.register(PriceHistory)

