import json
from threading import Lock
from time import monotonic
from urllib.error import URLError
from urllib.request import Request, urlopen

FALLBACK_WEATHER = {
    "temperature_c": 29.0,
    "weather_summary": "cerah berawan",
    "source": "fallback",
}

WEATHER_CODES = {
    0: "cerah",
    1: "cerah berawan",
    2: "cerah berawan",
    3: "berawan",
    45: "berkabut",
    48: "berkabut",
    51: "gerimis ringan",
    53: "gerimis",
    55: "gerimis lebat",
    61: "hujan ringan",
    63: "hujan",
    65: "hujan lebat",
    71: "salju ringan",
    73: "salju",
    75: "salju lebat",
    80: "hujan lokal ringan",
    81: "hujan lokal",
    82: "hujan lokal lebat",
    95: "badai petir",
    96: "badai petir dan hujan es",
    99: "badai petir dan hujan es lebat",
}


class WeatherService:
    def __init__(
        self,
        latitude: float = -7.78,
        longitude: float = 110.35,
        cache_seconds: int = 20 * 60,
    ):
        self.latitude = latitude
        self.longitude = longitude
        self.cache_seconds = cache_seconds
        self._cached_weather: dict | None = None
        self._cache_expires_at = 0.0
        self._lock = Lock()

    def get_current(self) -> dict:
        with self._lock:
            if self._cached_weather and monotonic() < self._cache_expires_at:
                return dict(self._cached_weather)

            weather = self._fetch_current()
            self._cached_weather = weather
            self._cache_expires_at = monotonic() + self.cache_seconds
            return dict(weather)

    def _fetch_current(self) -> dict:
        url = (
            "https://api.open-meteo.com/v1/forecast"
            f"?latitude={self.latitude}&longitude={self.longitude}"
            "&current=temperature_2m,weather_code&timezone=Asia%2FJakarta"
        )
        request = Request(url, headers={"User-Agent": "KWT-Mekar-Lestari-API/1.0"})
        try:
            with urlopen(request, timeout=4) as response:
                current = json.load(response)["current"]
            return {
                "temperature_c": float(current["temperature_2m"]),
                "weather_summary": WEATHER_CODES.get(
                    int(current["weather_code"]), "kondisi cuaca tidak diketahui"
                ),
                "source": "open-meteo",
            }
        except (URLError, TimeoutError, OSError, ValueError, KeyError, TypeError):
            return dict(FALLBACK_WEATHER)