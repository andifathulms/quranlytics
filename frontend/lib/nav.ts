// Single source of truth for primary navigation, grouped by what people come
// to do: Read (tilāwah), Review (memorization + saved verses), Analyze (every
// tool for studying the text, including exploration and community).
// Consumed by Header (desktop menus), MobileNav (drawer), Breadcrumbs, and the
// /analyze hub. Keep labels short — they render as menu items and crumbs.

export interface NavItem {
  href: string;
  label: string;
  description: string;
  /** Optional sub-heading inside a large group's menu (e.g. "Explore"). */
  section?: string;
}

export interface NavGroup {
  label: string;
  /** Landing route for the group (used for active-state + breadcrumb). */
  href: string;
  items: NavItem[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    label: "Read",
    href: "/",
    items: [
      {
        href: "/",
        label: "Reader",
        description: "Browse all 114 surahs with translations.",
      },
      {
        href: "/juz",
        label: "By Juzʾ",
        description: "Read the Quran in its 30 equal parts.",
      },
      {
        href: "/page",
        label: "By Page",
        description: "Jump to any of the 604 mushaf pages.",
      },
    ],
  },
  {
    label: "Review",
    href: "/review",
    items: [
      {
        href: "/review",
        label: "Memorization review",
        description: "Ayahs due for revision, scheduled by how well you knew them.",
      },
      {
        href: "/saved",
        label: "Bookmarks & notes",
        description: "Verses you saved and the notes you wrote.",
      },
      {
        href: "/dashboard",
        label: "My progress",
        description: "Reading streak, khatmah plan, and daily goal.",
      },
    ],
  },
  {
    label: "Analyze",
    href: "/analyze",
    items: [
      {
        href: "/analyze/word",
        label: "Word Frequency",
        section: "Text analysis",
        description: "Count a word across the Quran and see its distribution.",
      },
      {
        href: "/analyze/root",
        label: "Root Explorer",
        section: "Text analysis",
        description: "Walk a trilateral root and its derived forms.",
      },
      {
        href: "/analyze/cooccurrence",
        label: "Co-occurrence",
        section: "Text analysis",
        description: "Find verses where two words appear together.",
      },
      {
        href: "/analyze/rare",
        label: "Rare Words",
        section: "Text analysis",
        description: "Surface words that appear only once or twice.",
      },
      {
        href: "/analyze/refrain",
        label: "Refrains",
        section: "Text analysis",
        description: "Find repeated phrases and verbatim refrains across the Quran.",
      },
      {
        href: "/analyze/structure",
        label: "Structure",
        section: "Text analysis",
        description: "Verse rhythm, paired surahs, and ring structures.",
      },
      {
        href: "/analyze/morphology",
        label: "Morphology",
        section: "Text analysis",
        description: "Grammatical make-up — word class, verb form, mood, voice.",
      },
      {
        href: "/analyze/stats",
        label: "Statistics",
        section: "Text analysis",
        description: "Per-surah word, letter, and unique-form counts.",
      },
      {
        href: "/semantic",
        label: "Semantic Search",
        section: "Explore",
        description: "Search by meaning across English, Indonesian, Arabic.",
      },
      {
        href: "/themes",
        label: "Themes",
        section: "Explore",
        description: "Verses clustered by semantic theme.",
      },
      {
        href: "/explore/names",
        label: "99 Names",
        section: "Explore",
        description: "The Asmā' al-Ḥusnā — roots, occurrences, and verses.",
      },
      {
        href: "/explore/prophets",
        label: "Prophets",
        section: "Explore",
        description: "The 25 prophets — verses that name and refer to each.",
      },
      {
        href: "/explore",
        label: "Miracle Facts",
        section: "Explore",
        description: "Documented patterns verified against live data.",
      },
      {
        href: "/discoveries",
        label: "Discoveries",
        section: "Community",
        description: "Patterns shared by the community.",
      },
    ],
  },
];

// Flat lookup of route -> label, for breadcrumbs on deep routes.
export const NAV_LABELS: Record<string, string> = NAV_GROUPS.reduce(
  (acc, group) => {
    acc[group.href] = group.label;
    for (const item of group.items) acc[item.href] = item.label;
    return acc;
  },
  {} as Record<string, string>,
);
