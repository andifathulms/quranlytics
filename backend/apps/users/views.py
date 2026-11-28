"""Auth, bookmark/note, reading-progress and ḥifẓ review views."""
from __future__ import annotations

from datetime import timedelta

from django.utils import timezone
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.common.envelope import envelope
from apps.common.throttles import RegisterRateThrottle

from apps.quran.models import Verse
from apps.quran.serializers import VerseDetailSerializer

from .hifz import GRADES, next_interval
from .models import Bookmark, HifzCard, Note, ReadingState
from .serializers import (
    BookmarkSerializer,
    HifzCardSerializer,
    NoteSerializer,
    ReadingStateSerializer,
    RegisterSerializer,
    UserSerializer,
)


class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]
    throttle_classes = [RegisterRateThrottle]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return envelope(
            UserSerializer(user).data, status=status.HTTP_201_CREATED
        )


class MeView(generics.RetrieveAPIView):
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def retrieve(self, request, *args, **kwargs):
        return envelope(UserSerializer(request.user).data)


class _OwnedListCreateView(generics.ListCreateAPIView):
    """Base list/create scoped to the requesting user."""

    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return self.model.objects.filter(
            user=self.request.user
        ).select_related("verse__surah")

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    def list(self, request, *args, **kwargs):
        data = self.get_serializer(self.get_queryset(), many=True).data
        return envelope(data, meta={"count": len(data)})

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)
        return envelope(serializer.data, status=status.HTTP_201_CREATED)


class BookmarkListCreateView(_OwnedListCreateView):
    model = Bookmark
    serializer_class = BookmarkSerializer


class BookmarkDeleteView(generics.DestroyAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = BookmarkSerializer

    def get_queryset(self):
        return Bookmark.objects.filter(user=self.request.user)

    def destroy(self, request, *args, **kwargs):
        self.perform_destroy(self.get_object())
        return envelope({"deleted": True}, status=status.HTTP_200_OK)


class NoteListCreateView(_OwnedListCreateView):
    model = Note
    serializer_class = NoteSerializer


class ReadingProgressView(APIView):
    """GET the user's reading state; POST {surah, verse} to record a position.

    POST updates the resume point, the per-surah furthest verse, and the daily
    reading streak (consecutive calendar days with any reading activity).
    """

    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        state, _ = ReadingState.objects.get_or_create(user=request.user)
        return envelope(ReadingStateSerializer(state).data)

    def post(self, request):
        try:
            surah = int(request.data["surah"])
            verse = int(request.data["verse"])
        except (KeyError, TypeError, ValueError):
            return envelope(
                errors=[{"message": "Provide integer 'surah' and 'verse'."}],
                status=status.HTTP_400_BAD_REQUEST,
            )
        if not (1 <= surah <= 114) or verse < 1:
            return envelope(
                errors=[{"message": "surah must be 1–114 and verse >= 1."}],
                status=status.HTTP_400_BAD_REQUEST,
            )

        state, _ = ReadingState.objects.get_or_create(user=request.user)
        state.last_surah = surah
        state.last_verse = verse

        progress = state.progress or {}
        key = str(surah)
        old_furthest = int(progress.get(key, 0))
        delta = max(0, verse - old_furthest)  # new ground covered
        progress[key] = max(old_furthest, verse)
        state.progress = progress

        today = timezone.localdate()
        new_day = state.last_read_date != today
        if state.last_read_date == today:
            pass  # streak already counted today
        elif state.last_read_date == today - timedelta(days=1):
            state.streak_count += 1
        else:
            state.streak_count = 1
        state.longest_streak = max(state.longest_streak, state.streak_count)
        # Daily-goal counter: reset on a new day, then add today's new ayahs.
        if new_day:
            state.today_ayahs = 0
            # Log the day for the streak heatmap (kept to a recent window).
            iso = today.isoformat()
            days = state.reading_days or []
            if iso not in days:
                days.append(iso)
            state.reading_days = days[-180:]
        state.today_ayahs += delta
        state.last_read_date = today
        state.save()
        return envelope(ReadingStateSerializer(state).data)

    def patch(self, request):
        """Set the daily reading goal (new ayahs/day; 0 disables it)."""
        try:
            goal = int(request.data["daily_goal"])
        except (KeyError, TypeError, ValueError):
            return envelope(
                errors=[{"message": "Provide integer 'daily_goal'."}],
                status=status.HTTP_400_BAD_REQUEST,
            )
        goal = max(0, min(goal, 1000))
        state, _ = ReadingState.objects.get_or_create(user=request.user)
        state.daily_goal = goal
        state.save(update_fields=["daily_goal", "updated_at"])
        return envelope(ReadingStateSerializer(state).data)


class NoteDetailView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = NoteSerializer

    def get_queryset(self):
        return Note.objects.filter(user=self.request.user)

    def retrieve(self, request, *args, **kwargs):
        return envelope(self.get_serializer(self.get_object()).data)

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop("partial", False)
        serializer = self.get_serializer(
            self.get_object(), data=request.data, partial=partial
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return envelope(serializer.data)

    def destroy(self, request, *args, **kwargs):
        self.perform_destroy(self.get_object())
        return envelope({"deleted": True})


def _hifz_cards(user):
    return HifzCard.objects.filter(user=user).select_related("verse__surah")


def _hifz_meta(user) -> dict:
    cards = HifzCard.objects.filter(user=user)
    today = timezone.localdate()
    return {
        "total": cards.count(),
        "due_count": cards.filter(due_date__lte=today).count(),
    }


class HifzListView(APIView):
    """GET /hifz/ — every verse the user is memorizing, soonest due first.

    meta carries {total, due_count} so the home page can show the queue size
    without loading the list.
    """

    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        cards = _hifz_cards(request.user)
        if request.query_params.get("due") in ("1", "true"):
            cards = cards.filter(due_date__lte=timezone.localdate())
        return envelope(
            HifzCardSerializer(cards, many=True).data, meta=_hifz_meta(request.user)
        )


class HifzDueView(APIView):
    """GET /hifz/due/?limit=20 — due cards with full verse data (text,
    translations, words) for a review session. Overdue cards come first."""

    permission_classes = [permissions.IsAuthenticated]
    MAX_LIMIT = 50

    def get(self, request):
        try:
            limit = int(request.query_params.get("limit", 20))
        except ValueError:
            limit = 20
        limit = max(1, min(limit, self.MAX_LIMIT))
        cards = list(
            _hifz_cards(request.user)
            .filter(due_date__lte=timezone.localdate())
            .prefetch_related(
                "verse__translations", "verse__words__root", "verse__words__segments"
            )[:limit]
        )
        data = [
            {**HifzCardSerializer(c).data, "verse": VerseDetailSerializer(c.verse).data}
            for c in cards
        ]
        return envelope(data, meta=_hifz_meta(request.user))


class HifzReviewView(APIView):
    """POST /hifz/review/ {verse_id, grade} — record a recall grade and
    schedule the next review. Creates the card on first review."""

    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        grade = request.data.get("grade")
        try:
            verse_id = int(request.data["verse_id"])
        except (KeyError, TypeError, ValueError):
            return envelope(
                errors=[{"message": "Provide integer 'verse_id'."}],
                status=status.HTTP_400_BAD_REQUEST,
            )
        if grade not in GRADES:
            return envelope(
                errors=[{"message": f"grade must be one of: {', '.join(GRADES)}."}],
                status=status.HTTP_400_BAD_REQUEST,
            )
        if not Verse.objects.filter(pk=verse_id).exists():
            return envelope(
                errors=[{"message": "Verse not found."}],
                status=status.HTTP_404_NOT_FOUND,
            )

        today = timezone.localdate()
        card, _ = HifzCard.objects.get_or_create(
            user=request.user, verse_id=verse_id, defaults={"due_date": today}
        )
        interval = next_interval(card.interval_days, card.reps, grade)
        card.interval_days = interval
        card.due_date = today + timedelta(days=interval)
        card.last_grade = grade
        card.last_reviewed_at = timezone.now()
        if grade == "again":
            card.lapses += 1
            card.reps = 0
        else:
            card.reps += 1
        card.save()
        card = _hifz_cards(request.user).get(pk=card.pk)
        return envelope(HifzCardSerializer(card).data, meta=_hifz_meta(request.user))


class HifzCardDeleteView(APIView):
    """DELETE /hifz/{verse_id}/ — stop reviewing a verse."""

    permission_classes = [permissions.IsAuthenticated]

    def delete(self, request, verse_id: int):
        deleted, _ = HifzCard.objects.filter(user=request.user, verse_id=verse_id).delete()
        if not deleted:
            return envelope(
                errors=[{"message": "Not in your review list."}],
                status=status.HTTP_404_NOT_FOUND,
            )
        return Response(status=status.HTTP_204_NO_CONTENT)
