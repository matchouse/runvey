import type * as React from "react";

import type { CatalogItem } from "./catalog-data";

// Near-black brand colors (Ghost, Umami, ...) disappear on a dark background,
// so those icons use the theme's foreground on hover instead.
function isDark(hex: string) {
  const n = parseInt(hex.replace("#", ""), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 60;
}

export function CatalogGrid({
  items,
  onSelect,
}: {
  items: CatalogItem[];
  onSelect?: (item: CatalogItem) => void;
}) {
  // The grid draws its dividers with `gap-px` over a border-colored background,
  // so empty cells in the last row are filled to keep that row clean.
  const fill2 = (2 - (items.length % 2)) % 2;
  const fill3 = (3 - (items.length % 3)) % 3;

  return (
    <div className="grid grid-cols-1 gap-px overflow-hidden rounded-lg border bg-border sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelect?.(item)}
            style={
              {
                "--brand": isDark(item.color) ? "var(--foreground)" : item.color,
              } as React.CSSProperties
            }
            className="group flex h-12 items-center gap-3 bg-background px-4 text-left outline-none transition-colors hover:bg-accent/60 focus-visible:bg-accent/60"
          >
            <Icon
              size={16}
              className="shrink-0 text-muted-foreground transition-colors group-hover:text-(--brand) group-focus-visible:text-(--brand)"
            />
            <span className="truncate text-sm font-medium">{item.name}</span>
            <span className="ml-auto shrink-0 text-xs text-muted-foreground">{item.category}</span>
          </button>
        );
      })}
      {Array.from({ length: fill2 }, (_, i) => (
        <div key={`f2-${i}`} className="hidden bg-background sm:block lg:hidden" />
      ))}
      {Array.from({ length: fill3 }, (_, i) => (
        <div key={`f3-${i}`} className="hidden bg-background lg:block" />
      ))}
    </div>
  );
}
