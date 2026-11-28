"""User-owned reader data: bookmarks, notes, reading history.

Uses Django's built-in User. JWT auth is handled by simplejwt.
"""
from __future__ import annotations

from django.conf import settings
from django.db import models

from apps.quran.models import Verse


class Bookmark(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="bookmarks",
    )
    verse = models.ForeignKey(
        Verse, on_delete=models.CASCADE, related_name="bookmarks"
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ("user", "verse")
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"Bookmark {self.verse} by {self.user}"


class Note(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="notes",
    )
    verse = models.ForeignKey(
        Verse, on_delete=models.CASCADE, related_name="notes"
    )
    body = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-updated_at"]

    def __str__(self) -> str:
        return f"Note on {self.verse} by {self.user}"


class ReadingState(models.Model):
    """A user's reading progress: resume point, per-surah furthest verse, and a
    daily reading streak. One row per user (updated as they read)."""

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="reading_state",
    )
    last_surah = models.IntegerField(null=True, blank=True)
    last_verse = models.IntegerField(null=True, blank=True)
    # Furthest verse reached per surah: {"2": 50, ...}. Drives started/completed.
    progress = models.JSONField(default=dict, blank=True)
    streak_count = models.IntegerField(default=0)
    longest_streak = models.IntegerField(default=0)
    last_read_date = models.DateField(null=True, blank=True)
    # Daily reading goal: target new ayahs/day (0 = no goal). today_ayahs counts
    # new ground covered on last_read_date.
    daily_goal = models.IntegerField(default=0)
    today_ayahs = models.IntegerField(default=0)
    # ISO date strings of recent days with reading activity (for the heatmap).
    reading_days = models.JSONField(default=list, blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self) -> str:
        return f"ReadingState for {self.user}"


class ReadingHistory(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="history",
    )
    verse = models.ForeignKey(
        Verse, on_delete=models.CASCADE, related_name="+"
    )
    read_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-read_at"]
        verbose_name_plural = "Reading history"


class HifzCard(models.Model):
    """Spaced-repetition state for one verse a user is memorizing.

    Created the first time the user grades their recall of the verse; each
    later grade reschedules it (see apps.users.hifz.next_interval).
    """

    GRADE_CHOICES = [
        ("again", "Again"),
        ("hard", "Hard"),
        ("good", "Good"),
        ("easy", "Easy"),
    ]

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="hifz_cards",
    )
    verse = models.ForeignKey(Verse, on_delete=models.CASCADE, related_name="+")
    interval_days = models.PositiveIntegerField(default=0)
    reps = models.PositiveIntegerField(default=0)  # successful reviews
    lapses = models.PositiveIntegerField(default=0)  # times graded "again"
    last_grade = models.CharField(max_length=5, choices=GRADE_CHOICES, blank=True)
    due_date = models.DateField()
    last_reviewed_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ("user", "verse")
        ordering = ["due_date", "verse__surah__number", "verse__number"]
        indexes = [models.Index(fields=["user", "due_date"])]

    def __str__(self) -> str:
        return f"{self.user} · {self.verse} · due {self.due_date}"
