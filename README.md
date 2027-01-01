# SteamSage

SteamSage tracks the prices of more than 211,000 Steam games and emails you when a game on your wishlist gets cheaper.

## Live Demo

**[steamsage.onrender.com](https://steamsage.onrender.com)**

The API runs on a free plan that sleeps when nobody uses it, so the first load can take up to a minute.

## Features

- **Search and filters:** find games by title, filter by price and discount, and sort by popularity, price or discount
- **Deals:** every game that is on sale now, with the most reviewed games first
- **Historical lows:** games on sale at the lowest price SteamSage has recorded
- **Game pages:** description, Steam review score, current price, price statistics and a price history chart
- **Accounts:** register and log in, and stay logged in with automatic token renewal
- **Wishlist:** save games and see their current prices in one place
- **Price drop emails:** one daily email that lists every price drop on your wishlist, with a switch to turn it off

Prices are in Canadian dollars. Price history starts when SteamSage first checks a game.

## Tech Stack

| Part | Technologies |
|---|---|
| Backend | Python, Django, Django REST Framework, Simple JWT |
| Background jobs | Celery, Redis, GitHub Actions |
| Database | PostgreSQL (Neon), SQLite for local development |
| Frontend | React, Vite, React Query, React Router, Tailwind CSS, daisyUI, Recharts |
| Hosting | Render |

## Engineering Highlights

- **Batched Steam requests:** details are requested for 200 games at a time, so updating the whole catalogue takes about 1,060 requests instead of 211,000. Prices are requested 100 at a time.
- **Work split by type:** Celery refreshes prices every 6 hours and sends emails once a day. GitHub Actions runs the long imports of new games, images, descriptions and reviews.
- **Steam rate limits:** price updates are limited to 20 requests a minute, and updates that wait too long expire before the next round starts.
- **Safe price updates:** rows are locked while prices are saved, so two jobs can't overwrite each other. A history record is added only when the price changes.
- **Indexes for the main lists:** an index on the title cut the sorted game list from about 25 ms to 8 ms in local tests with 211,000 games.
- **Caching:** deals and historical lows are cached in Redis for 30 minutes. If Redis is down, the API reads from the database instead.
- **One token renewal at a time:** when several requests fail because the login expired, the frontend renews the token once and repeats them all.

## Setup

You need Python 3.12 or newer, Node.js 22.12 or newer, Redis, and a free [Steam Web API key](https://steamcommunity.com/dev/apikey).

### 1. Backend

```bash
git clone https://github.com/VKaiuk/SteamSage.git
cd SteamSage/backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

On Windows, use `venv\Scripts\activate` instead of the `source` line.

Create a file named `.env` in the `backend` folder:

```env
SECRET_KEY=replace-this-with-a-long-random-text-of-50-characters
DEBUG=True
STEAM_API_KEY=your-steam-api-key
```

Create the database, import the games and start the API:

```bash
python manage.py migrate
python manage.py import_games
python manage.py runserver
```

### 2. Prices

Start Redis. Then open a second terminal in `backend`, activate `venv` and start Celery:

```bash
celery -A config worker --beat --loglevel info
```

Prices refresh every 6 hours. To start the first refresh now, open another terminal in `backend`, activate `venv` and run:

```bash
python manage.py shell -c "from games.tasks import schedule_price_updates; schedule_price_updates.delay()"
```

Refreshing every game takes about 2 hours, but the first prices appear within a minute.

### 3. Frontend

Open a new terminal in `frontend`:

```bash
npm ci
npm run dev
```

Open [localhost:5173](http://localhost:5173).

## Contact

**Viktor Kaiuk**
- Email: vityakaiuk@gmail.com
- GitHub: [github.com/VKaiuk](https://github.com/VKaiuk)
