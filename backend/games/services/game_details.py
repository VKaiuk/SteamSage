from html import unescape

from django.core.cache import cache

from .steam_api import SteamAPIError, SteamTemporaryError, get_game_details

DETAILS_TIMEOUT = 60 * 60 * 24
NO_DETAILS_TIMEOUT = 60 * 60


def get_cached_game_details(steam_id):
    key = f"game-details:{steam_id}"
    details = cache.get(key)

    if details is not None:
        return details

    timeout = DETAILS_TIMEOUT

    try:
        game = get_game_details(steam_id)
        details = {
            "description": unescape(game["description"]),
            "header_image": game["header_image"],
            "is_free": game["is_free"],
        }
    except SteamTemporaryError:
        raise
    except SteamAPIError:
        details = {"description": "", "header_image": "", "is_free": False}
        timeout = NO_DETAILS_TIMEOUT

    cache.set(key, details, timeout)
    return details
