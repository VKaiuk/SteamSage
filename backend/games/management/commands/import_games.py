from django.core.management.base import BaseCommand

from games.tasks import import_game


class Command(BaseCommand):
    help = "Import new games. Celery updates their prices"

    def handle(self, *args, **options):
        import_game()
        self.stdout.write("Games imported")
