// URL search params for /$team: every list control lives in the URL so a view
// can be shared, bookmarked and survives a refresh. Defaults are left out of the URL.
import {
  projectServers,
  projectStatus,
  servers,
  statuses,
  type Project,
  type ProjectStatus,
  type Server,
} from "@/data/projects";

export const sortFields = [
  { value: "updated", label: "Last updated" },
  { value: "created", label: "Created" },
  { value: "name", label: "Name" },
] as const;

export type SortField = (typeof sortFields)[number]["value"];
export type SortDir = "asc" | "desc";
export type View = "grid" | "table";

export type ProjectsSearch = {
  q?: string;
  status?: ProjectStatus[];
  server?: Server[];
  sort?: SortField;
  dir?: SortDir;
  view?: View;
  page?: number;
};

export const PAGE_SIZE = { grid: 12, table: 15 } satisfies Record<View, number>;

// The natural direction for each field; `dir` is only stored when it differs.
export const defaultDir: Record<SortField, SortDir> = {
  updated: "desc",
  created: "desc",
  name: "asc",
};

function pickList<T extends string>(raw: unknown, allowed: readonly T[]): T[] | undefined {
  const list = (Array.isArray(raw) ? raw : typeof raw === "string" ? raw.split(",") : []).filter(
    (v): v is T => allowed.includes(v as T),
  );
  return list.length ? [...new Set(list)] : undefined;
}

function pickOne<T extends string>(raw: unknown, allowed: readonly T[]): T | undefined {
  return allowed.includes(raw as T) ? (raw as T) : undefined;
}

export function validateProjectsSearch(raw: Record<string, unknown>): ProjectsSearch {
  const q = typeof raw.q === "string" ? raw.q.trim() : String(raw.q ?? "").trim();
  const page = Number(raw.page);
  const sort = pickOne(
    raw.sort,
    sortFields.map((s) => s.value),
  );
  const dir = pickOne(raw.dir, ["asc", "desc"] as const);
  return {
    q: q || undefined,
    status: pickList(
      raw.status,
      statuses.map((s) => s.value),
    ),
    server: pickList(raw.server, servers),
    sort: sort === "updated" ? undefined : sort,
    dir: dir === defaultDir[sort ?? "updated"] ? undefined : dir,
    view: raw.view === "table" ? "table" : undefined,
    page: Number.isInteger(page) && page > 1 ? page : undefined,
  };
}

export function queryProjects(all: Project[], search: ProjectsSearch) {
  const q = search.q?.toLowerCase();
  const sort = search.sort ?? "updated";
  const dir = search.dir ?? defaultDir[sort];
  const view = search.view ?? "grid";

  const filtered = all.filter(
    (p) =>
      (!q ||
        p.name.toLowerCase().includes(q) ||
        p.domains.some((d) => d.toLowerCase().includes(q)) ||
        p.services.some(
          (s) => s.name.toLowerCase().includes(q) || s.tech.name.toLowerCase().includes(q),
        )) &&
      (!search.status || search.status.includes(projectStatus(p))) &&
      (!search.server || projectServers(p).some((s) => search.server!.includes(s))),
  );

  const sign = dir === "asc" ? 1 : -1;
  const sorted = filtered.toSorted((a, b) => {
    if (sort === "name") return sign * a.name.localeCompare(b.name);
    const key = sort === "created" ? "createdAt" : "updatedAt";
    return sign * (Date.parse(a[key]) - Date.parse(b[key]));
  });

  const pageSize = PAGE_SIZE[view];
  const pageCount = Math.max(1, Math.ceil(sorted.length / pageSize));
  const page = Math.min(search.page ?? 1, pageCount);
  const items = sorted.slice((page - 1) * pageSize, page * pageSize);

  return { items, total: sorted.length, page, pageCount, pageSize, sort, dir, view };
}
