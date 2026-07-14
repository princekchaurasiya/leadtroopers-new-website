"""Small utilities."""
import re
import uuid


def slugify(text: str) -> str:
    s = re.sub(r"[^a-zA-Z0-9\s-]", "", text).strip().lower()
    s = re.sub(r"[\s_-]+", "-", s)
    return s[:80] or uuid.uuid4().hex[:12]


def estimate_reading_time(md: str) -> int:
    words = len(re.findall(r"\w+", md or ""))
    return max(1, round(words / 220))
