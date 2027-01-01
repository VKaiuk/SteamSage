import json
import os
from html import unescape

import requests
from dotenv import load_dotenv

load_dotenv()

BASE_URL = "https://store.steampowered.com/api"

APP_LIST_URL = "https://api.steampowered.com/IStoreService/GetAppList/v1/"
ITEMS_URL = "https://api.steampowered.com/IStoreBrowseService/GetItems/v1/"
IMAGES_URL = "https://shared.akamai.steamstatic.com/store_item_assets/"
STEAM_API_KEY = os.getenv("STEAM_API_KEY")
STEAM_COUNTRY = os.getenv("STEAM_COUNTRY", "ca")


class SteamAPIError(Exception):
    pass


class SteamTemporaryError(SteamAPIError):
    pass


class SteamRateLimitError(SteamTemporaryError):
    pass


def steam_request(endpoint, params=None):
    try:
        response = requests.get(endpoint, params=params, timeout=15)
    except (requests.Timeout, requests.ConnectionError) as error:
        raise SteamTemporaryError("Steam request failed") from error

    if response.status_code == 429:
        raise SteamRateLimitError("Steam rate limit reached")

    if response.status_code >= 500:
        raise SteamTemporaryError(f"Steam server error: {response.status_code}")

    response.raise_for_status()
    return response.json()


def get_steam_game_list(last_appid=0):
    response = steam_request(
        APP_LIST_URL,
        params={
            "key": STEAM_API_KEY,
            "last_appid": last_appid,
            "max_results": 10000,
        }
    ).get("response") or {}

    next_appid = response.get("last_appid") if response.get("have_more_results") else None

    return response.get("apps") or [], next_appid


def get_prices(steam_ids):
    response = steam_request(
        f"{BASE_URL}/appdetails",
        params={
            "appids": ",".join(str(steam_id) for steam_id in steam_ids),
            "filters": "price_overview",
            "cc": STEAM_COUNTRY,
        }
    )

    if not response:
        raise SteamAPIError("Steam returned no prices")

    prices = {}

    for steam_id in steam_ids:
        result = response.get(str(steam_id)) or {}
        price = (result.get("data") or {}).get("price_overview")

        if price and price["currency"] != "CAD":
            price = None

        prices[steam_id] = price and {
            "current_price": price["final"],
            "original_price": price["initial"],
            "discount_percent": price["discount_percent"],
        }

    return prices


def get_details(steam_ids):
    query = {
        "ids": [{"appid": steam_id} for steam_id in steam_ids],
        "context": {"language": "english", "country_code": STEAM_COUNTRY},
        "data_request": {
            "include_assets": True,
            "include_basic_info": True,
            # Without this, every game is saved with 0 reviews.
            "include_reviews": True,
        },
    }

    data = steam_request(ITEMS_URL, params={"input_json": json.dumps(query)})
    games = data["response"].get("store_items", [])

    details = {}

    for game in games:
        assets = game.get("assets", {})
        info = game.get("basic_info", {})

        if "header" not in assets:
            continue

        image_path = assets["asset_url_format"].replace("${FILENAME}", assets["header"])

        reviews = game.get("reviews", {}).get("summary_filtered", {})

        details[game["appid"]] = {
            "header_image": IMAGES_URL + image_path,
            "description": unescape(info.get("short_description", "")),
            "is_free": game.get("is_free", False),
            "review_count": reviews.get("review_count", 0),
            "positive_percent": reviews.get("percent_positive", 0),
        }

    return details
