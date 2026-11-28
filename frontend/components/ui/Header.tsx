"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { Logo } from "@/components/brand/Logo";
import { cn } from "@/lib/cn";
import { NAV_GROUPS } from "@/lib/nav";
import type { NavGroup, NavItem } from "@/lib/nav";

import { AuthMenu } from "./AuthMenu";
import { GlobalSearch } from "./GlobalSearch";
import { MobileNav } from "./MobileNav";
import { ThemeToggle } from "./ThemeToggle";
import { Icon } from "./Icon";

function isGroupActive(group: NavGroup, pathname: string): boolean {
  if (group.href !== "/" && pathname.startsWith(group.href)) return true;
  return group.items.some(
    (item) =>
      item.href === pathname ||
      (item.href !== "/" && pathname.startsWith(item.href)),
  );
}

// Split a group's items into [section, items] pairs, preserving order.
function sectionsOf(items: NavItem[]): [string, NavItem[]][] {
  const out: [string, NavItem[]][] = [];
  for (const item of items) {
    const key = item.section ?? "";
    const last = out[out.length - 1];
    if (last && last[0] === key) last[1].push(item);
    else out.push([key, [item]]);
  }
  return out;
}

function DesktopNav({ pathname }: { pathname: string }) {
  return (
    <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
      {NAV_GROUPS.map((group) => {
        const active = isGroupActive(group, pathname);
        // Single-item groups are plain links; multi-item groups get a dropdown.
        if (group.items.length === 1) {
          return (
            <Link
              key={group.label}
              href={group.items[0].href}
              className={cn(
                "rounded px-3 py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg",
                active ? "font-medium text-fg" : "text-muted hover:text-fg",
              )}
            >
              {group.label}
            </Link>
          );
        }
        const sections = sectionsOf(group.items);
        const wide = sections.length > 1;
        const renderItem = (item: NavItem) => {
          const itemActive = item.href === pathname;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={cn(
                  "block rounded-md px-3 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
                  itemActive ? "bg-surface-2" : "hover:bg-surface-2",
                )}
              >
                <span className="block text-sm font-medium text-fg">{item.label}</span>
                <span className="block text-xs text-muted">{item.description}</span>
              </Link>
            </li>
          );
        };
        return (
          // Wide (sectioned) menus anchor to the header container, not the
          // button, so the multi-column panel never runs off-screen.
          <div key={group.label} className={cn("group", !wide && "relative")}>
            <button
              className={cn(
                "rounded px-3 py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg",
                active ? "font-medium text-fg" : "text-muted hover:text-fg",
              )}
              aria-haspopup="true"
            >
              {group.label}
              <Icon name="chevron-down" className="ml-0.5 inline h-3.5 w-3.5 align-[-2px]" />
            </button>
            <div
              className={cn(
                "invisible absolute top-full z-40 pt-2 opacity-0 transition-opacity group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100",
                wide ? "inset-x-4" : "left-0 min-w-[16rem]",
              )}
            >
              {wide ? (
                <div className="grid grid-cols-3 gap-2 rounded-xl border border-border bg-surface p-3 shadow-lg">
                  {sections.map(([title, items]) => (
                    <div key={title}>
                      <p className="px-3 pb-1 pt-1 text-[0.7rem] font-semibold uppercase tracking-wider text-muted">
                        {title}
                      </p>
                      <ul>{items.map(renderItem)}</ul>
                    </div>
                  ))}
                </div>
              ) : (
                <ul className="rounded-lg border border-border bg-surface p-2 shadow-lg">
                  {group.items.map(renderItem)}
                </ul>
              )}
            </div>
          </div>
        );
      })}
    </nav>
  );
}

export function Header() {
  const pathname = usePathname();

  return (
    <header className="border-b border-border bg-bg text-fg">
      <div className="relative mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link
          href="/"
          aria-label="Quranlytics home"
          className="rounded text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
        >
          <Logo className="h-7 w-auto sm:h-8" title="Quranlytics" />
        </Link>

        <DesktopNav pathname={pathname} />

        <div className="flex items-center gap-3">
          <GlobalSearch />
          <ThemeToggle />
          <div className="hidden md:block">
            <AuthMenu variant="surface" />
          </div>
          <MobileNav pathname={pathname} />
        </div>
      </div>
    </header>
  );
}
