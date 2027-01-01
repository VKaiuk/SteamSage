from django.db import models
from django.contrib.auth.models import AbstractUser


class User(AbstractUser):
    email = models.EmailField(unique=True)
    email_notifications = models.BooleanField(default=True)

    def __str__(self):
        return self.username
