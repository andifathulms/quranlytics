"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { ScoredVerseList } from "@/components/semantic/ScoredVerseList";
import { api, ApiError } from "@/lib/api/client";
import type { ScoredVerse, Tafsir, Verse } from "@/lib/api/types";
import { useAuth } from "@/lib/auth/AuthContext";

import { useReaderAudio } from "./ReaderAudio";
import { Icon } from "@/components/ui/Icon";

type Panel = "none" | "note" | "tafsir" | "related";

export function VerseToolbar({ verse }: { verse: Verse }) {
  const { user, bookmarks, notes, toggleBookmark, saveNote, removeNote } = useAuth();
  const audio = useReaderAudio();
  const [panel, setPanel] = useState<Panel>("none");

  const bookmarked = bookmarks.has(verse.id);
  const note = notes.get(verse.id);
  const isPlaying = audio.currentId === verse.id && audio.playing;

  const btn =
    "inline-flex min-h-[32px] items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium text-muted transition-colors hover:bg-surface-2 hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent aria-pressed:text-gold-ink";

  const [copied, setCopied] = useState(false);
  async function copyVerse() {
    // Arabic exactly as sourced, then translations, then the reference.
    const lines = [
      verse.text_uthmani,
      ...verse.translations.map((t) => t.text),
      `— Quran ${verse.verse_key}`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join("\n\n"));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  }

  // On hover-capable screens the actions stay out of the way until the verse
  // is hovered or focused (or a panel is open); on touch they are always shown.
  const reveal =
    panel === "none"
      ? "[@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 group-focus-within:opacity-100"
      : "";

  return (
    <div className="mt-3">
      <div
        className={`flex flex-wrap items-center gap-0.5 transition-opacity ${reveal}`}
      >
        <span className="mr-1 font-mono text-xs tabular-nums text-gold-ink">
          {verse.verse_key}
        </span>
        {/* Bookmark */}
        {user ? (
          <button
            onClick={() => toggleBookmark(verse.id)}
            className={btn}
            aria-pressed={bookmarked}
            title={bookmarked ? "Remove bookmark" : "Bookmark"}
          >
            <Icon name={bookmarked ? "bookmark-filled" : "bookmark"} className="h-4 w-4" />
            {bookmarked ? "Bookmarked" : "Bookmark"}
          </button>
        ) : (
          <Link href="/account" className={btn} title="Sign in to bookmark">
            <Icon name="bookmark" className="h-4 w-4" />
            Bookmark
          </Link>
        )}

        {/* Audio — shares the surah-wide player (continuous from here). */}
        <button
          onClick={() => audio.toggle(verse.id)}
          className={btn}
          title="Play recitation"
          aria-pressed={isPlaying}
        >
          <Icon name={isPlaying ? "pause" : "listen"} className="h-4 w-4" />
          {isPlaying ? "Pause" : "Listen"}
        </button>

        <button onClick={copyVerse} className={btn} title="Copy verse">
          <Icon name={copied ? "check" : "copy"} className="h-4 w-4" />
          {copied ? "Copied" : "Copy"}
        </button>

        {/* Note */}
        {user ? (
          <button
            onClick={() => setPanel((p) => (p === "note" ? "none" : "note"))}
            className={btn}
            title="Note"
          >
            <Icon name="note" className="h-4 w-4" />
            {note ? "Edit note" : "Note"}
          </button>
        ) : (
          <Link href="/account" className={btn} title="Sign in to take notes">
            <Icon name="note" className="h-4 w-4" />
            Note
          </Link>
        )}

        {/* Tafsir */}
        <button
          onClick={() => setPanel((p) => (p === "tafsir" ? "none" : "tafsir"))}
          className={btn}
          title="Tafsir (Ibn Kathir)"
          aria-pressed={panel === "tafsir"}
        >
          <Icon name="tafsir" className="h-4 w-4" />
          Tafsir
        </button>

        {/* Related verses (semantic cross-reference) */}
        <button
          onClick={() => setPanel((p) => (p === "related" ? "none" : "related"))}
          className={btn}
          title="Semantically related verses"
          aria-pressed={panel === "related"}
        >
          <Icon name="related" className="h-4 w-4" />
          Related
        </button>
      </div>

      {panel === "note" && user && (
        <NoteEditor
          initial={note?.body ?? ""}
          hasNote={Boolean(note)}
          onSave={(body) => saveNote(verse.id, body)}
          onDelete={() => removeNote(verse.id)}
          onClose={() => setPanel("none")}
        />
      )}

      {panel === "tafsir" && <TafsirPanel verseKey={verse.verse_key} />}

      {panel === "related" && <RelatedPanel verseId={verse.id} />}
    </div>
  );
}

function RelatedPanel({ verseId }: { verseId: number }) {
  const [verses, setVerses] = useState<ScoredVerse[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    api
      .crossReferences(verseId, 8)
      .then((res) => active && setVerses(res.data.verses))
      .catch(
        (e) =>
          active &&
          setError(e instanceof ApiError ? e.message : "Failed to load related verses"),
      );
    return () => {
      active = false;
    };
  }, [verseId]);

  return (
    <div className="mt-2 rounded-lg border border-border bg-surface p-4">
      <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">
        Semantically related verses
      </div>
      {error && <p className="text-sm text-danger">{error}</p>}
      {!verses && !error && (
        <p className="text-sm text-muted">Loading…</p>
      )}
      {verses && verses.length === 0 && (
        <p className="text-sm text-muted">
          No related verses (embeddings may not be built yet).
        </p>
      )}
      {verses && verses.length > 0 && <ScoredVerseList verses={verses} />}
    </div>
  );
}

function NoteEditor({
  initial,
  hasNote,
  onSave,
  onDelete,
  onClose,
}: {
  initial: string;
  hasNote: boolean;
  onSave: (body: string) => Promise<void>;
  onDelete: () => Promise<void>;
  onClose: () => void;
}) {
  const [body, setBody] = useState(initial);
  const [busy, setBusy] = useState(false);

  return (
    <div className="mt-2 rounded-lg border border-border bg-surface p-3">
      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        rows={3}
        placeholder="Your note on this verse…"
        className="w-full rounded border border-border bg-surface px-2 py-1 text-sm text-fg focus:border-accent focus:outline-none"
      />
      <div className="mt-2 flex gap-2 text-xs">
        <button
          disabled={busy || !body.trim()}
          onClick={async () => {
            setBusy(true);
            await onSave(body.trim());
            setBusy(false);
            onClose();
          }}
          className="rounded bg-khatulistiwa px-3 py-1 text-parchment disabled:opacity-50"
        >
          Save
        </button>
        {hasNote && (
          <button
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              await onDelete();
              setBusy(false);
              onClose();
            }}
            className="rounded border border-danger/40 px-3 py-1 text-danger"
          >
            Delete
          </button>
        )}
        <button onClick={onClose} className="px-2 py-1 text-muted">
          Cancel
        </button>
      </div>
    </div>
  );
}

function TafsirPanel({ verseKey }: { verseKey: string }) {
  const [lang, setLang] = useState<"en" | "id">("en");
  const [tafsir, setTafsir] = useState<Tafsir | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    setTafsir(null);
    api
      .tafsir(verseKey, lang)
      .then((res) => active && setTafsir(res.data))
      .catch(
        (e) =>
          active &&
          setError(e instanceof ApiError ? e.message : "Failed to load tafsir"),
      )
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [verseKey, lang]);

  return (
    <div className="mt-2 rounded-lg border border-border bg-surface p-4">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wide text-muted">
          {tafsir?.resource_name ?? "Tafsir"}
        </span>
        <div className="flex gap-1 text-xs">
          {(["en", "id"] as const).map((l) => (
            <button
              key={l}
              onClick={() => setLang(l)}
              className={`rounded px-2 py-0.5 ${
                lang === l
                  ? "bg-khatulistiwa text-parchment"
                  : "border border-border text-muted"
              }`}
            >
              {l === "en" ? "Ibn Kathir" : "Kemenag"}
            </button>
          ))}
        </div>
      </div>
      {loading && <p className="text-sm text-muted">Loading tafsir…</p>}
      {error && <p className="text-sm text-danger">{error}</p>}
      {tafsir && (
        <div
          className="tafsir-body max-h-96 overflow-y-auto whitespace-pre-line text-sm leading-relaxed text-fg"
          dangerouslySetInnerHTML={{ __html: tafsir.text }}
        />
      )}
    </div>
  );
}
