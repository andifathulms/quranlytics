"""Tests for ḥifẓ spaced-repetition scheduling and the review API."""
from __future__ import annotations

from datetime import timedelta

import pytest
from django.contrib.auth import get_user_model
from django.utils import timezone

from apps.users.hifz import MAX_INTERVAL_DAYS, next_interval

pytestmark = pytest.mark.django_db


def _client_for(username: str):
    from rest_framework.test import APIClient
    from rest_framework_simplejwt.tokens import RefreshToken

    user = get_user_model().objects.create_user(username=username, password="x")
    c = APIClient()
    c.credentials(HTTP_AUTHORIZATION=f"Bearer {RefreshToken.for_user(user).access_token}")
    return c, user


@pytest.fixture
def auth_client():
    return _client_for("hafiz")


class TestScheduler:
    @pytest.mark.parametrize(
        "grade,expected", [("again", 1), ("hard", 2), ("good", 4), ("easy", 9)]
    )
    def test_first_review_intervals(self, grade, expected):
        assert next_interval(0, 0, grade) == expected

    def test_good_grows_interval(self):
        assert next_interval(4, 1, "good") == 10

    def test_hard_always_moves_forward(self):
        assert next_interval(1, 1, "hard") == 2

    def test_again_resets_to_tomorrow(self):
        assert next_interval(60, 5, "again") == 1

    def test_interval_is_capped(self):
        assert next_interval(300, 9, "easy") == MAX_INTERVAL_DAYS

    def test_rejects_unknown_grade(self):
        with pytest.raises(ValueError):
            next_interval(0, 0, "perfect")


class TestReviewAPI:
    def test_requires_auth(self, api, verse):
        assert api.get("/api/v1/hifz/").status_code == 401
        res = api.post("/api/v1/hifz/review/", {"verse_id": verse.id, "grade": "good"})
        assert res.status_code == 401

    def test_first_review_creates_card(self, auth_client, verse):
        c, _ = auth_client
        res = c.post(
            "/api/v1/hifz/review/", {"verse_id": verse.id, "grade": "good"}, format="json"
        )
        assert res.status_code == 200
        body = res.json()
        card = body["data"]
        assert card["verse_key"] == "1:2"
        assert card["interval_days"] == 4
        assert card["reps"] == 1
        assert card["due_date"] == (timezone.localdate() + timedelta(days=4)).isoformat()
        assert body["meta"] == {"total": 1, "due_count": 0}

    def test_again_counts_a_lapse_and_resets_reps(self, auth_client, verse):
        c, _ = auth_client
        c.post("/api/v1/hifz/review/", {"verse_id": verse.id, "grade": "good"}, format="json")
        card = c.post(
            "/api/v1/hifz/review/", {"verse_id": verse.id, "grade": "again"}, format="json"
        ).json()["data"]
        assert card["interval_days"] == 1
        assert card["lapses"] == 1
        assert card["reps"] == 0

    def test_validates_input(self, auth_client, verse):
        c, _ = auth_client
        bad_grade = c.post(
            "/api/v1/hifz/review/", {"verse_id": verse.id, "grade": "great"}, format="json"
        )
        assert bad_grade.status_code == 400
        missing = c.post("/api/v1/hifz/review/", {"grade": "good"}, format="json")
        assert missing.status_code == 400
        unknown = c.post(
            "/api/v1/hifz/review/", {"verse_id": 999999, "grade": "good"}, format="json"
        )
        assert unknown.status_code == 404

    def test_due_lists_only_cards_due_today_with_verse(self, auth_client, verse):
        from apps.users.models import HifzCard

        c, user = auth_client
        HifzCard.objects.create(
            user=user, verse=verse, due_date=timezone.localdate() - timedelta(days=2)
        )
        res = c.get("/api/v1/hifz/due/")
        assert res.status_code == 200
        body = res.json()
        assert body["meta"]["due_count"] == 1
        item = body["data"][0]
        assert item["verse"]["text_uthmani"] == verse.text_uthmani
        assert "words" in item["verse"]

        # Rescheduling it into the future empties the due list.
        c.post("/api/v1/hifz/review/", {"verse_id": verse.id, "grade": "easy"}, format="json")
        assert c.get("/api/v1/hifz/due/").json()["data"] == []
        assert c.get("/api/v1/hifz/?due=1").json()["data"] == []
        assert len(c.get("/api/v1/hifz/").json()["data"]) == 1

    def test_cards_are_private_to_each_user(self, auth_client, verse):
        c, _ = auth_client
        c.post("/api/v1/hifz/review/", {"verse_id": verse.id, "grade": "good"}, format="json")
        other, _ = _client_for("someone-else")
        assert other.get("/api/v1/hifz/").json()["data"] == []
        assert other.delete(f"/api/v1/hifz/{verse.id}/").status_code == 404

    def test_delete_stops_reviewing(self, auth_client, verse):
        c, _ = auth_client
        c.post("/api/v1/hifz/review/", {"verse_id": verse.id, "grade": "good"}, format="json")
        assert c.delete(f"/api/v1/hifz/{verse.id}/").status_code == 204
        assert c.get("/api/v1/hifz/").json()["meta"]["total"] == 0
