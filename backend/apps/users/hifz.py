"""Spaced-repetition scheduling for ḥifẓ (memorization) review.

A deliberately small scheduler in the spirit of SM-2: each recall grade sets
the number of days until the verse is due again. Recalling well grows the
interval; forgetting resets it to tomorrow. Kept pure (no ORM) so it is easy
to test and to tune.
"""
from __future__ import annotations

GRADES = ("again", "hard", "good", "easy")
MAX_INTERVAL_DAYS = 365

# Interval for the very first review of a verse, by grade.
FIRST_INTERVALS = {"again": 1, "hard": 2, "good": 4, "easy": 9}
# Growth multiplier on the previous interval for later reviews.
GROWTH = {"hard": 1.2, "good": 2.5, "easy": 3.5}


def next_interval(previous_days: int, reps: int, grade: str) -> int:
    """Days until the next review after recalling a verse with `grade`.

    `previous_days` is the interval that led to this review and `reps` the
    number of successful reviews so far (0 for a verse never reviewed).
    """
    if grade not in GRADES:
        raise ValueError(f"grade must be one of {', '.join(GRADES)}")
    if grade == "again":
        return 1
    if reps == 0 or previous_days <= 0:
        return FIRST_INTERVALS[grade]
    grown = round(previous_days * GROWTH[grade])
    # Always move forward by at least a day so "hard" never stalls.
    return min(MAX_INTERVAL_DAYS, max(previous_days + 1, grown))
