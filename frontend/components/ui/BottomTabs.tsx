"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { useAuth } from "@/lib/auth/AuthContext";
import { cn } from "@/lib/cn";

// Opens GlobalSearch from anywhere (it listens for this event).
export const OPEN_SEARCH_EVENT = "quranlytics:open-search";

type Tab = {
  label: string;
  href?: string;
  match: (p: string) => boolean;
  icon: React.ReactNode;
  onClick?: () => void;
};

const icon = (d: React.ReactNode) => (
  <svg
    viewBox="0 0 20 20"
    className="h-5 w-5"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {d}
  </svg>
);

const READ_PREFIXES = ["/juz", "/page"];
const ANALYZE_PREFIXES = ["/analyze", "/explore", "/semantic", "/themes", "/discoveries"];
const REVIEW_PREFIXES = ["/review", "/saved"];
const ME_PREFIXES = ["/dashboard", "/account", "/u/"];

// Bottom tab bar for phones: the four things people do, always one tap away.
// Hidden on md+ where the header navigation has room.
export function BottomTabs() {
  const pathname = usePathname();
  const { user } = useAuth();

  const starts = (prefixes: string[]) => (p: string) =>
    prefixes.some((x) => p.startsWith(x));
  const isSurah = (p: string) => /^\/\d+$/.test(p);

  const tabs: Tab[] = [
    {
      label: "Read",
      href: "/",
      match: (p) => p === "/" || isSurah(p) || starts(READ_PREFIXES)(p),
      icon: icon(
        <>
          <path d="M3 4.5c2.5-1 4.8-1 7 .5 2.2-1.5 4.5-1.5 7-.5v11c-2.5-1-4.8-1-7 .5-2.2-1.5-4.5-1.5-7-.5z" />
          <path d="M10 5v11" />
        </>,
      ),
    },
    {
      label: "Search",
      match: () => false,
      onClick: () => window.dispatchEvent(new Event(OPEN_SEARCH_EVENT)),
      icon: icon(
        <>
          <circle cx="9" cy="9" r="5.5" />
          <path d="M13 13l4 4" />
        </>,
      ),
    },
    {
      label: "Review",
      href: "/review",
      match: starts(REVIEW_PREFIXES),
      icon: icon(
        <>
          <path d="M16.5 10a6.5 6.5 0 1 1-2-4.7" />
          <path d="M15 2.5v3.5h-3.5" />
          <path d="M10 7v3.2l2.2 1.4" />
        </>,
      ),
    },
    {
      label: "Analyze",
      href: "/analyze",
      match: starts(ANALYZE_PREFIXES),
      icon: icon(<path d="M3.5 16V10M8 16V4.5M12.5 16v-7M17 16V7.5" />),
    },
    {
      label: "Me",
      href: user ? "/dashboard" : "/account",
      match: starts(ME_PREFIXES),
      icon: icon(
        <>
          <circle cx="10" cy="7" r="3.25" />
          <path d="M3.75 17c.9-3.2 3.3-4.75 6.25-4.75S15.35 13.8 16.25 17" />
        </>,
      ),
    },
  ];

  const cls = (active: boolean) =>
    cn(
      "flex min-h-[52px] flex-1 flex-col items-center justify-center gap-0.5 text-[0.68rem] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent",
      active ? "font-semibold text-fg" : "text-muted",
    );

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="flex">
        {tabs.map((t) => {
          const active = t.match(pathname);
          return (
            <li key={t.label} className="flex flex-1">
              {t.href ? (
                <Link
                  href={t.href}
                  className={cls(active)}
                  aria-current={active ? "page" : undefined}
                >
                  {t.icon}
                  {t.label}
                </Link>
              ) : (
                <button type="button" onClick={t.onClick} className={cls(false)}>
                  {t.icon}
                  {t.label}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
