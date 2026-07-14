"""In-memory sliding-window rate limiter (per key)."""
import time
from fastapi import HTTPException

from config import RATE_LIMIT_MAX, RATE_LIMIT_WINDOW_S

_buckets: dict[str, list[float]] = {}


def check_rate_limit(key: str, max_hits: int = RATE_LIMIT_MAX, window_s: int = RATE_LIMIT_WINDOW_S) -> None:
    now = time.time()
    bucket = _buckets.setdefault(key, [])
    bucket[:] = [t for t in bucket if now - t < window_s]
    if len(bucket) >= max_hits:
        raise HTTPException(status_code=429, detail="Too many submissions. Please try again later.")
    bucket.append(now)
