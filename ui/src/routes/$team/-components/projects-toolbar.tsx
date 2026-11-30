import * as React from "react";
import { ArrowDownWideNarrow, ArrowUpNarrowWide, LayoutGrid, List, Search, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { Kbd } from "@/components/ui/kbd";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

import { FacetedFilter } from "@/components/faceted-filter";
import { StatusDot } from "@/components/project/parts";
import {
  projectServers,
  projectStatus,
  servers,
  statuses,
  type Project,
  type ProjectStatus,
  type Server,
} from "@/data/projects";
import {
  sortFields,
  type ProjectsSearch,
  type SortDir,
  type SortField,
  type View,
} from "./projects-search";

export function ProjectsToolbar({
  all,
  search,
  sort,
  dir,
  view,
  onChange,
}: {
  all: Project[];
  search: ProjectsSearch;
  sort: SortField;
  dir: SortDir;
  view: View;
  onChange: (patch: Partial<ProjectsSearch>) => void;
}) {
  const filtered = Boolean(search.q || search.status || search.server);
  const sortLabel = sortFields.find((s) => s.value === sort)?.label;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <SearchInput value={search.q ?? ""} onChange={(q) => onChange({ q: q || undefined })} />

      <FacetedFilter<ProjectStatus>
        title="Status"
        selected={search.status ?? []}
        onChange={(v) => onChange({ status: v.length ? v : undefined })}
        options={statuses.map((s) => ({
          ...s,
          icon: <StatusDot status={s.value} />,
          count: all.filter((p) => projectStatus(p) === s.value).length,
        }))}
      />
      <FacetedFilter<Server>
        title="Server"
        selected={search.server ?? []}
        onChange={(v) => onChange({ server: v.length ? v : undefined })}
        options={servers.map((s) => ({
          value: s,
          label: s,
          count: all.filter((p) => projectServers(p).includes(s)).length,
        }))}
      />
      {filtered && (
        <Button
          variant="ghost"
          onClick={() => onChange({ q: undefined, status: undefined, server: undefined })}
        >
          Reset
          <X data-icon="inline-end" />
        </Button>
      )}

      <div className="ml-auto flex items-center gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button variant="outline">
                {dir === "asc" ? <ArrowUpNarrowWide /> : <ArrowDownWideNarrow />}
                <span className="hidden sm:inline">{sortLabel}</span>
              </Button>
            }
          />
          <DropdownMenuContent align="end" className="min-w-44">
            <DropdownMenuGroup>
              <DropdownMenuLabel>Sort by</DropdownMenuLabel>
              <DropdownMenuRadioGroup
                value={sort}
                onValueChange={(v: SortField) =>
                  // Switching field resets to that field's natural direction.
                  onChange({ sort: v, dir: undefined })
                }
              >
                {sortFields.map((s) => (
                  <DropdownMenuRadioItem key={s.value} value={s.value}>
                    {s.label}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuLabel>Order</DropdownMenuLabel>
              <DropdownMenuRadioGroup
                value={dir}
                onValueChange={(v: SortDir) => onChange({ dir: v })}
              >
                <DropdownMenuRadioItem value="asc">
                  <ArrowUpNarrowWide />
                  {sort === "name" ? "A → Z" : "Oldest first"}
                </DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="desc">
                  <ArrowDownWideNarrow />
                  {sort === "name" ? "Z → A" : "Newest first"}
                </DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>

        <ToggleGroup
          variant="outline"
          spacing={0}
          value={[view]}
          onValueChange={(v: string[]) => v[0] && onChange({ view: v[0] as View })}
        >
          <ToggleGroupItem value="grid" aria-label="Card view">
            <LayoutGrid />
          </ToggleGroupItem>
          <ToggleGroupItem value="table" aria-label="Table view">
            <List />
          </ToggleGroupItem>
        </ToggleGroup>
      </div>
    </div>
  );
}

// Typing stays local and is written to the URL after a short pause, so every
// keystroke doesn't trigger a navigation. `/` focuses the field from anywhere.
function SearchInput({ value, onChange }: { value: string; onChange: (q: string) => void }) {
  const [text, setText] = React.useState(value);
  const ref = React.useRef<HTMLInputElement>(null);

  // Follow outside changes (Reset button, back/forward).
  const [prev, setPrev] = React.useState(value);
  if (value !== prev) {
    setPrev(value);
    setText(value);
  }

  React.useEffect(() => {
    if (text.trim() === value) return;
    const t = setTimeout(() => onChange(text.trim()), 200);
    return () => clearTimeout(t);
  }, [text, value, onChange]);

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (e.key !== "/" || el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))
        return;
      e.preventDefault();
      ref.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <InputGroup className="w-full sm:w-64">
      <InputGroupAddon>
        <Search />
      </InputGroupAddon>
      <InputGroupInput
        ref={ref}
        type="search"
        placeholder="Search projects…"
        aria-label="Search projects"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            setText("");
            e.currentTarget.blur();
          }
        }}
      />
      <InputGroupAddon align="inline-end">
        {text ? (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => setText("")}
            className="rounded-sm text-muted-foreground hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        ) : (
          <Kbd>/</Kbd>
        )}
      </InputGroupAddon>
    </InputGroup>
  );
}
