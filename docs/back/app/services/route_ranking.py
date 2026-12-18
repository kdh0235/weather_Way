"""Rank walking route candidates using estimated travel and rain exposure times."""

from dataclasses import dataclass
from enum import Enum
from math import isfinite
from typing import Iterable


class RouteMode(str, Enum):
    RAIN = "rain"
    BALANCED = "balanced"
    FAST = "fast"


@dataclass(frozen=True)
class RouteCandidate:
    route_id: str
    duration_seconds: float
    rain_seconds: float

    def __post_init__(self) -> None:
        if not self.route_id.strip():
            raise ValueError("route_id must not be empty")
        if not isfinite(self.duration_seconds) or self.duration_seconds <= 0:
            raise ValueError("duration_seconds must be finite and positive")
        if not isfinite(self.rain_seconds) or not 0 <= self.rain_seconds <= self.duration_seconds:
            raise ValueError("rain_seconds must be between zero and duration_seconds")


def rank_routes(candidates: Iterable[RouteCandidate], mode: RouteMode) -> list[RouteCandidate]:
    """Return candidates in preference order. Ties are resolved by route ID."""
    mode = RouteMode(mode)
    routes = list(candidates)
    if len({route.route_id for route in routes}) != len(routes):
        raise ValueError("route_id must be unique")
    if not routes:
        return []

    if mode is RouteMode.RAIN:
        return sorted(routes, key=lambda r: (r.rain_seconds, r.duration_seconds, r.route_id))
    if mode is RouteMode.FAST:
        return sorted(routes, key=lambda r: (r.duration_seconds, r.rain_seconds, r.route_id))

    # Normalize both metrics so the balanced mode gives them equal weight.
    max_duration = max(route.duration_seconds for route in routes)
    max_rain = max(route.rain_seconds for route in routes)

    def balanced_key(route: RouteCandidate) -> tuple[float, float, float, str]:
        rain_score = route.rain_seconds / max_rain if max_rain else 0.0
        score = 0.5 * route.duration_seconds / max_duration + 0.5 * rain_score
        return score, route.rain_seconds, route.duration_seconds, route.route_id

    return sorted(routes, key=balanced_key)
