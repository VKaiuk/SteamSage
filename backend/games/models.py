from django.db import models

# Create your models here.

class Game(models.Model):
    steam_id = models.PositiveIntegerField(unique=True)

    title = models.CharField(max_length=255)
    description = models.CharField(blank=True)

    header_image = models.URLField(
        max_length=500,
        blank=True
    )

    realese_date = models.DateField(null=True, blank=True)

    is_free = models.BooleanField(default=False)

    current_price = models.PositiveIntegerField(
        null=True, blank=True
    )

    original_price = models.PositiveIntegerField(
        null=True, blank=True
    )

    lowest_price = models.PositiveIntegerField(
        blank=True, null=True
    )

    discount_percent = models.PositiveSmallIntegerField(default=0)

    currency = models.CharField(max_length=3, default="CAD")

    review_count = models.PositiveIntegerField(default=0)
    positive_percent = models.PositiveSmallIntegerField(default=0)

    is_tracked = models.BooleanField(default=True)

    last_checked_at = models.DateTimeField(null= True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["title"]

        indexes = [
            models.Index(fields=["title", "id"]),
            models.Index(fields=["-review_count", "id"]),
            models.Index(fields=["-discount_percent"]),
            models.Index(fields=['current_price']),
            models.Index(fields=["is_tracked", "last_checked_at"]),
        ]

    def __str__(self):
        return self.title

class PriceHistory(models.Model):
    game = models.ForeignKey(
        Game,
        on_delete=models.CASCADE,
        related_name="price_history"
    )

    price = models.PositiveIntegerField()
    original_price = models.PositiveIntegerField()

    discount_percent = models.PositiveSmallIntegerField(default=0)

    recorded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-recorded_at"]

        indexes = [
            models.Index(
                fields=["game", "-recorded_at"]
            )
        ]

    def __str__(self):
        return f"{self.game.title} - {self.price / 100:.2f}"