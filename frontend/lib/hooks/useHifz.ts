"use client";

import { useCallback, useEffect, useState } from "react";

import { auth } from "@/lib/api/auth";
import type { HifzCard, HifzGrade, HifzMeta } from "@/lib/api/types";
import { useAuth } from "@/lib/auth/AuthContext";
import { useToast } from "@/lib/toast/ToastContext";

// The signed-in reader's memorization cards (verse id → card) and the review
// queue size, with a grade() that records a recall grade and reschedules.
// `enabled` lets the reader load cards only when Memorize mode is in use.
export function useHifz(enabled = true) {
  const { token } = useAuth();
  const { toast } = useToast();
  const [cards, setCards] = useState<Map<number, HifzCard>>(new Map());
  const [meta, setMeta] = useState<HifzMeta | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!enabled || !token) return;
    let alive = true;
    auth
      .hifzList(token)
      .then((res) => {
        if (!alive) return;
        setCards(new Map(res.data.map((c) => [c.verse_id, c])));
        setMeta(res.meta);
      })
      .catch(() => {
        // Non-fatal: grading still works and will create cards.
      })
      .finally(() => alive && setLoaded(true));
    return () => {
      alive = false;
    };
  }, [enabled, token]);

  const grade = useCallback(
    async (verseId: number, g: HifzGrade): Promise<HifzCard | null> => {
      if (!token) return null;
      try {
        const res = await auth.hifzReview(token, verseId, g);
        setCards((prev) => new Map(prev).set(verseId, res.data));
        setMeta(res.meta);
        return res.data;
      } catch {
        toast("Couldn't save that review. Check your connection and try again.", "error");
        return null;
      }
    },
    [token, toast],
  );

  return { signedIn: Boolean(token), cards, meta, loaded, grade };
}
