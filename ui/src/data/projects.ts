// Projects shown on /$team. Hard-coded until the control plane serves them.
// A project is a group of services that can have several domains and run
// across several servers.
//
// Each service has two separate fields:
// - `kind`: how Runvey runs it. A fixed list; it decides networking, the
//   service page's tabs and where the service is grouped.
// - `role`: a free-form label for people (Frontend, API, Cache…). Filled in
//   from the tech, editable, and nothing depends on it.
import type { IconType } from "@icons-pack/react-simple-icons";
import {
  SiAstro,
  SiAstroHex,
  SiBun,
  SiBunHex,
  SiClickhouse,
  SiClickhouseHex,
  SiDjango,
  SiDjangoHex,
  SiDocker,
  SiDockerHex,
  SiFastapi,
  SiFastapiHex,
  SiGo,
  SiGoHex,
  SiLaravel,
  SiLaravelHex,
  SiMeilisearch,
  SiMeilisearchHex,
  SiMinio,
  SiMinioHex,
  SiMongodb,
  SiMongodbHex,
  SiMysql,
  SiMysqlHex,
  SiNextdotjs,
  SiNextdotjsHex,
  SiNodedotjs,
  SiNodedotjsHex,
  SiNuxt,
  SiNuxtHex,
  SiPostgresql,
  SiPostgresqlHex,
  SiRabbitmq,
  SiRabbitmqHex,
  SiRedis,
  SiRedisHex,
  SiRemix,
  SiRemixHex,
  SiRubyonrails,
  SiRubyonrailsHex,
  SiRust,
  SiRustHex,
  SiSvelte,
  SiSvelteHex,
  SiVite,
  SiViteHex,
} from "@icons-pack/react-simple-icons";

// --- Kinds -------------------------------------------------------------------

export type ServiceKind = "web" | "private" | "static" | "worker" | "cron" | "job" | "database";

/** Where a kind is grouped on the Overview and in the "+N" summaries. */
export type ServiceGroup = "public" | "internal" | "background" | "data";

export const serviceKinds: {
  value: ServiceKind;
  label: string;
  group: ServiceGroup;
  description: string;
}[] = [
  {
    value: "web",
    label: "Web service",
    group: "public",
    description: "Long-running, serves HTTP, reachable through domains and routes",
  },
  {
    value: "static",
    label: "Static site",
    group: "public",
    description: "Built files served from the edge; no running process",
  },
  {
    value: "private",
    label: "Private service",
    group: "internal",
    description: "Long-running, listens on a port, reachable only inside the project",
  },
  {
    value: "worker",
    label: "Worker",
    group: "background",
    description: "Long-running, no port; e.g. a queue consumer",
  },
  {
    value: "cron",
    label: "Cron job",
    group: "background",
    description: "Runs on a schedule and exits",
  },
  {
    value: "job",
    label: "Job",
    group: "background",
    description: "Runs once, e.g. migrations before each deploy",
  },
  {
    value: "database",
    label: "Database",
    group: "data",
    description: "Stateful service with a volume, backups and a connection string",
  },
];

export const serviceGroups: { value: ServiceGroup; label: string }[] = [
  { value: "public", label: "Public" },
  { value: "internal", label: "Internal" },
  { value: "background", label: "Background" },
  { value: "data", label: "Databases" },
];

export function kindInfo(kind: ServiceKind) {
  return serviceKinds.find((k) => k.value === kind)!;
}

/** Kinds that listen on a port other services can reach. */
export function hasPrivateAddress(kind: ServiceKind) {
  return kind === "web" || kind === "private" || kind === "database";
}

// --- Tech --------------------------------------------------------------------

/** A tech brings defaults for a new service; the service can override them. */
export type Tech = {
  name: string;
  icon: IconType;
  color: string;
  kind: ServiceKind;
  role: string;
  port?: number;
};

const tech = {
  next: {
    name: "Next.js",
    icon: SiNextdotjs,
    color: SiNextdotjsHex,
    kind: "web",
    role: "Frontend",
  },
  astro: { name: "Astro", icon: SiAstro, color: SiAstroHex, kind: "static", role: "Website" },
  vite: { name: "Vite", icon: SiVite, color: SiViteHex, kind: "static", role: "Frontend" },
  svelte: { name: "SvelteKit", icon: SiSvelte, color: SiSvelteHex, kind: "web", role: "Frontend" },
  nuxt: { name: "Nuxt", icon: SiNuxt, color: SiNuxtHex, kind: "web", role: "Frontend" },
  remix: { name: "Remix", icon: SiRemix, color: SiRemixHex, kind: "web", role: "Frontend" },
  node: { name: "Node.js", icon: SiNodedotjs, color: SiNodedotjsHex, kind: "web", role: "API" },
  bun: { name: "Bun", icon: SiBun, color: SiBunHex, kind: "web", role: "API" },
  go: { name: "Go", icon: SiGo, color: SiGoHex, kind: "web", role: "API" },
  rust: { name: "Rust", icon: SiRust, color: SiRustHex, kind: "web", role: "API" },
  django: { name: "Django", icon: SiDjango, color: SiDjangoHex, kind: "web", role: "App" },
  fastapi: { name: "FastAPI", icon: SiFastapi, color: SiFastapiHex, kind: "web", role: "API" },
  rails: { name: "Rails", icon: SiRubyonrails, color: SiRubyonrailsHex, kind: "web", role: "App" },
  laravel: { name: "Laravel", icon: SiLaravel, color: SiLaravelHex, kind: "web", role: "App" },
  docker: { name: "Docker", icon: SiDocker, color: SiDockerHex, kind: "worker", role: "Worker" },
  postgres: {
    name: "PostgreSQL",
    icon: SiPostgresql,
    color: SiPostgresqlHex,
    kind: "database",
    role: "Database",
    port: 5432,
  },
  mysql: {
    name: "MySQL",
    icon: SiMysql,
    color: SiMysqlHex,
    kind: "database",
    role: "Database",
    port: 3306,
  },
  mongodb: {
    name: "MongoDB",
    icon: SiMongodb,
    color: SiMongodbHex,
    kind: "database",
    role: "Database",
    port: 27017,
  },
  redis: {
    name: "Redis",
    icon: SiRedis,
    color: SiRedisHex,
    kind: "database",
    role: "Cache",
    port: 6379,
  },
  rabbitmq: {
    name: "RabbitMQ",
    icon: SiRabbitmq,
    color: SiRabbitmqHex,
    kind: "database",
    role: "Queue",
    port: 5672,
  },
  minio: {
    name: "MinIO",
    icon: SiMinio,
    color: SiMinioHex,
    kind: "database",
    role: "Storage",
    port: 9000,
  },
  clickhouse: {
    name: "ClickHouse",
    icon: SiClickhouse,
    color: SiClickhouseHex,
    kind: "database",
    role: "Analytics",
    port: 8123,
  },
  meili: {
    name: "Meilisearch",
    icon: SiMeilisearch,
    color: SiMeilisearchHex,
    kind: "database",
    role: "Search",
    port: 7700,
  },
} satisfies Record<string, Tech>;
type TechId = keyof typeof tech;

// --- Services and projects -----------------------------------------------------

export const servers = ["fra-1", "fra-2", "ams-1", "nyc-1", "sgp-1"] as const;
export type Server = (typeof servers)[number];

export type ServiceStatus = "running" | "deploying" | "failed" | "stopped";

export type Service = {
  id: string;
  /** Unique within the project; used in URLs. */
  name: string;
  kind: ServiceKind;
  role: string;
  tech: Tech;
  status: ServiceStatus;
  server: Server;
  /** Port on the private network, for kinds that listen on one. */
  port?: number;
  /** Cron expression, for cron jobs. */
  schedule?: string;
  deployedAt: string;
};

export const serviceStatuses: { value: ServiceStatus; label: string }[] = [
  { value: "running", label: "Running" },
  { value: "deploying", label: "Deploying" },
  { value: "failed", label: "Failed" },
  { value: "stopped", label: "Stopped" },
];

/** Address other services in the project use to reach this one. */
export function internalAddress(project: Pick<Project, "name">, s: Service) {
  return `${s.name}.${project.name}.internal${s.port ? `:${s.port}` : ""}`;
}

/** Project health, derived from its services. */
export type ProjectStatus = "healthy" | "deploying" | "degraded" | "stopped";

export const statuses: { value: ProjectStatus; label: string }[] = [
  { value: "healthy", label: "Healthy" },
  { value: "deploying", label: "Deploying" },
  { value: "degraded", label: "Degraded" },
  { value: "stopped", label: "Stopped" },
];

export type Project = {
  id: string;
  name: string;
  /** Primary domain first. */
  domains: string[];
  services: Service[];
  createdAt: string;
  updatedAt: string;
  usage?: Usage;
};

// Shape the list endpoint should return per project (see the card sparkline).
// For projects with domains this is requests at the edge, summed over all domains.
// `points` is always 24 hourly buckets, oldest → newest, empty hours as 0.
export type Usage = {
  metric: "requests" | "cpu";
  window: "24h";
  points: number[];
  /** Requests: sum over the window. CPU: latest value (0–100). */
  current: number;
  /** Same figure for the previous window, for the ↑/↓ change. */
  previous?: number;
  /** 0–1; a high value turns the line red. */
  errorRate?: number;
};

export function projectStatus(p: Pick<Project, "services">): ProjectStatus {
  const s = p.services.map((x) => x.status);
  if (s.every((x) => x === "stopped")) return "stopped";
  if (s.includes("failed")) return "degraded";
  if (s.includes("deploying")) return "deploying";
  return "healthy";
}

/** Servers the project's services run on, most-used first. */
export function projectServers(p: Pick<Project, "services">): Server[] {
  const count = new Map<Server, number>();
  for (const s of p.services) count.set(s.server, (count.get(s.server) ?? 0) + 1);
  return [...count.keys()].sort((a, b) => count.get(b)! - count.get(a)!);
}

export function getProject(id: string) {
  return projects.find((p) => p.id === id);
}

export function getService(project: Project, name: string) {
  return project.services.find((s) => s.name === name);
}

// Public first, then internal, background and data; kind order within a group.
const kindOrder = Object.fromEntries(serviceKinds.map((k, i) => [k.value, i])) as Record<
  ServiceKind,
  number
>;

// --- Fake data ---------------------------------------------------------------

// Service spec: "name:tech[@kind][#role]:server[:status]"
// e.g. "pdf:fastapi@private#PDF rendering:sgp-1:failed". Kind and role default
// to the tech's; status defaults to running.
type Seed = {
  name: string;
  domains: string[];
  services: string[];
  /** Cron schedules by service name. */
  schedules?: Record<string, string>;
  createdDays: number;
  updatedMinutes: number;
};

const seeds: Seed[] = [
  {
    name: "commerce-platform",
    domains: [
      "shop.example.com",
      "app.shop.example.com",
      "api.shop.example.com",
      "admin.shop.example.com",
      "cdn.shop.example.com",
      "status.shop.example.com",
    ],
    services: [
      "storefront:next:fra-1",
      "app:vite:fra-1",
      "admin:remix:fra-1",
      "gateway:go#API gateway:fra-2",
      "catalog:go@private:fra-2",
      "cart:node@private:fra-2",
      "checkout:go@private:fra-2",
      "payments:rust@private#Payments:fra-2",
      "orders:go@private:ams-1",
      "inventory:go@private:ams-1:deploying",
      "pricing:fastapi@private:ams-1",
      "search:rust@private#Search API:ams-1",
      "reviews:node@private:nyc-1",
      "recommendations:fastapi@private#ML inference:nyc-1:failed",
      "notifications:bun@worker#Notifications:nyc-1",
      "image-resizer:docker#Images:sgp-1",
      "pdf-invoices:docker#PDF rendering:sgp-1:failed",
      "nightly-reports:go@cron#Reports:nyc-1",
      "migrate:go@job#Migrations:fra-2",
      "postgres:postgres:fra-2",
      "orders-db:postgres:ams-1",
      "redis:redis:fra-2",
      "events:rabbitmq:ams-1",
      "media:minio:sgp-1",
      "analytics:clickhouse:nyc-1:failed",
    ],
    schedules: { "nightly-reports": "0 2 * * *" },
    createdDays: 520,
    updatedMinutes: 4,
  },
  {
    name: "acme-shop",
    domains: ["acme.shop", "app.acme.shop", "api.acme.shop"],
    services: [
      "web:next:fra-1",
      "app:vite:fra-1",
      "api:go:fra-2",
      "chat:node#Chat API:fra-2",
      "pdf:fastapi@private#PDF rendering:sgp-1:failed",
      "migrate:go@job#Migrations:fra-2",
      "postgres:postgres:fra-2",
      "redis:redis:fra-2",
    ],
    createdDays: 410,
    updatedMinutes: 12,
  },
  {
    name: "marketing-site",
    domains: ["acme.com", "www.acme.com"],
    services: ["web:astro:fra-1"],
    createdDays: 380,
    updatedMinutes: 35,
  },
  {
    name: "billing",
    domains: ["billing.acme.com"],
    services: [
      "dashboard:remix:fra-1",
      "api:go:fra-2",
      "invoices:go@cron#Invoicing:fra-2",
      "webhooks:go@worker#Webhooks:fra-2",
      "postgres:postgres:fra-2",
      "rabbitmq:rabbitmq:fra-2",
    ],
    schedules: { invoices: "0 6 1 * *" },
    createdDays: 365,
    updatedMinutes: 240,
  },
  {
    name: "auth",
    domains: ["auth.acme.com"],
    services: ["api:rust#Auth:fra-2:deploying", "postgres:postgres:fra-2", "redis:redis:fra-2"],
    createdDays: 300,
    updatedMinutes: 1,
  },
  {
    name: "docs",
    domains: ["docs.acme.com"],
    services: ["web:astro#Docs:ams-1", "search:meili:ams-1", "indexer:node@cron#Indexer:ams-1"],
    schedules: { indexer: "*/30 * * * *" },
    createdDays: 290,
    updatedMinutes: 60 * 26,
  },
  {
    name: "admin-panel",
    domains: ["admin.acme.com"],
    services: [
      "app:laravel:fra-1:failed",
      "queue:laravel@worker#Queue worker:fra-1:failed",
      "mysql:mysql:fra-1",
    ],
    createdDays: 270,
    updatedMinutes: 18,
  },
  {
    name: "recommendations",
    domains: [],
    services: [
      "api:fastapi@private#ML inference:nyc-1",
      "trainer:docker@cron#Model training:nyc-1",
      "redis:redis:nyc-1",
    ],
    schedules: { trainer: "0 4 * * 0" },
    createdDays: 250,
    updatedMinutes: 60 * 5,
  },
  {
    name: "storefront-eu",
    domains: ["shop.acme.eu", "api.shop.acme.eu"],
    services: [
      "web:nuxt:ams-1",
      "api:node:ams-1",
      "images:docker#Images:ams-1",
      "postgres:postgres:ams-1",
      "minio:minio:ams-1",
    ],
    createdDays: 240,
    updatedMinutes: 60 * 3,
  },
  {
    name: "legacy-crm",
    domains: ["crm.acme.com"],
    services: ["app:rails:fra-2:stopped", "postgres:postgres:fra-2:stopped"],
    createdDays: 900,
    updatedMinutes: 60 * 24 * 40,
  },
  {
    name: "notifications",
    domains: [],
    services: [
      "dispatcher:bun@worker#Dispatcher:fra-1",
      "email:docker#Email:fra-1",
      "push:docker#Push:fra-1",
      "digest:bun@cron#Daily digest:fra-1",
      "redis:redis:fra-1",
    ],
    schedules: { digest: "0 8 * * *" },
    createdDays: 200,
    updatedMinutes: 60 * 9,
  },
  {
    name: "analytics",
    domains: ["analytics.acme.com", "collect.acme.com"],
    services: [
      "dashboard:svelte:nyc-1",
      "collector:go#Collector:nyc-1",
      "ingest:go@worker#Ingest:nyc-1",
      "rollups:go@cron#Rollups:nyc-1",
      "clickhouse:clickhouse:nyc-1",
      "postgres:postgres:nyc-1",
    ],
    schedules: { rollups: "0 * * * *" },
    createdDays: 180,
    updatedMinutes: 60 * 14,
  },
  {
    name: "blog",
    domains: ["blog.acme.com"],
    services: ["web:svelte@static#Blog:ams-1"],
    createdDays: 170,
    updatedMinutes: 60 * 24 * 6,
  },
  {
    name: "partner-portal",
    domains: ["partners.acme.com", "api.partners.acme.com"],
    services: [
      "app:remix:fra-1:deploying",
      "api:node:fra-1",
      "migrate:node@job#Migrations:fra-1",
      "postgres:postgres:fra-2",
    ],
    createdDays: 160,
    updatedMinutes: 3,
  },
  {
    name: "search",
    domains: ["search.acme.com"],
    services: [
      "api:rust#Search API:fra-2",
      "indexer:rust@worker#Indexer:fra-2:failed",
      "meili:meili:fra-2",
    ],
    createdDays: 150,
    updatedMinutes: 47,
  },
  {
    name: "support",
    domains: ["support.acme.com", "widget.acme.com"],
    services: [
      "app:next:sgp-1",
      "widget:vite#Chat widget:sgp-1",
      "api:django#API:sgp-1",
      "postgres:postgres:sgp-1",
    ],
    createdDays: 140,
    updatedMinutes: 60 * 30,
  },
  {
    name: "ml-platform",
    domains: ["ml.acme.com"],
    services: [
      "console:next:nyc-1:stopped",
      "inference:fastapi@private#ML inference:nyc-1:stopped",
      "features:docker#Feature pipeline:nyc-1:stopped",
    ],
    createdDays: 130,
    updatedMinutes: 60 * 24 * 12,
  },
  {
    name: "internal-wiki",
    domains: ["wiki.acme.internal"],
    services: ["app:django#Wiki:fra-1", "postgres:postgres:fra-1"],
    createdDays: 120,
    updatedMinutes: 60 * 24 * 2,
  },
  {
    name: "mobile-backend",
    domains: ["m.api.acme.com"],
    services: [
      "bff:node#Mobile API:nyc-1",
      "users:go@private:nyc-1",
      "feed:go@private:fra-2",
      "media:docker#Media processing:sgp-1",
      "mongodb:mongodb:nyc-1",
      "redis:redis:nyc-1",
    ],
    createdDays: 90,
    updatedMinutes: 60 * 2,
  },
  {
    name: "status-page",
    domains: ["status.acme.com"],
    services: ["web:astro#Status page:sgp-1", "checker:go@cron#Uptime checks:nyc-1"],
    schedules: { checker: "* * * * *" },
    createdDays: 100,
    updatedMinutes: 60 * 24 * 9,
  },
  {
    name: "onboarding",
    domains: ["start.acme.com"],
    services: ["web:next:fra-1", "api:bun:fra-1", "postgres:postgres:fra-1"],
    createdDays: 70,
    updatedMinutes: 60 * 11,
  },
  {
    name: "events",
    domains: ["events.acme.com"],
    services: ["api:bun:nyc-1", "worker:docker#Event consumer:nyc-1", "rabbitmq:rabbitmq:nyc-1"],
    createdDays: 40,
    updatedMinutes: 90,
  },
  {
    name: "careers",
    domains: ["careers.acme.com"],
    services: ["web:nuxt#Careers site:sgp-1"],
    createdDays: 30,
    updatedMinutes: 60 * 24 * 8,
  },
  {
    name: "data-exports",
    domains: [],
    services: [
      "scheduler:django@cron#Export scheduler:fra-1:deploying",
      "exporter:docker#Exporter:fra-1",
      "minio:minio:fra-1",
    ],
    schedules: { scheduler: "0 */6 * * *" },
    createdDays: 20,
    updatedMinutes: 6,
  },
  {
    name: "chat",
    domains: ["chat.acme.com", "ws.chat.acme.com"],
    services: [
      "web:vite:ams-1",
      "gateway:rust#WebSocket gateway:ams-1",
      "history:go@private:fra-2",
      "postgres:postgres:fra-2",
      "redis:redis:ams-1",
    ],
    createdDays: 5,
    updatedMinutes: 25,
  },
];

// Deterministic PRNG so the fake charts don't change on every reload.
export function rng(seedText: string) {
  let h = 2166136261;
  for (const c of seedText) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

function fakeUsage(p: Omit<Project, "usage">): Usage | undefined {
  const status = projectStatus(p);
  if (status === "stopped") return undefined;
  const r = rng(p.name);
  const hour = new Date().getHours();

  // No public domain: show the busiest service's CPU instead of requests.
  if (p.domains.length === 0) {
    const base = 10 + r() * 40;
    const points = Array.from({ length: 24 }, () =>
      Math.round(Math.min(100, Math.max(1, base + (r() - 0.5) * 30 + (r() < 0.1 ? 35 : 0)))),
    );
    return { metric: "cpu", window: "24h", points, current: points[23] };
  }

  // Daily traffic curve peaking mid-afternoon, plus noise.
  const scale = 20 + r() ** 2 * 4000 * p.domains.length;
  const points = Array.from({ length: 24 }, (_, i) => {
    const h = (hour - 23 + i + 24) % 24;
    const daily = 0.55 + 0.45 * Math.sin(((h - 9) / 24) * 2 * Math.PI);
    return Math.round(scale * daily * (0.75 + r() * 0.5));
  });
  if (status === "deploying") points[23] = Math.round(points[23] * 0.4);
  const current = points.reduce((a, b) => a + b, 0);
  return {
    metric: "requests",
    window: "24h",
    points,
    current,
    previous: Math.round(current * (0.7 + r() * 0.6)),
    errorRate: status === "degraded" ? 0.06 + r() * 0.15 : r() * 0.02,
  };
}

function parseSpec(spec: string) {
  const [name, techPart, server, status = "running"] = spec.split(":");
  const m = /^([^@#]+)(?:@([^#]+))?(?:#(.+))?$/.exec(techPart)!;
  const t: Tech = tech[m[1] as TechId];
  const kind = (m[2] as ServiceKind | undefined) ?? t.kind;
  const port = !hasPrivateAddress(kind)
    ? undefined
    : (t.port ?? (kind === "database" ? undefined : kind === "private" ? 9000 : 8080));
  return {
    name,
    tech: t,
    kind,
    role: m[3] ?? t.role,
    port,
    server: server as Server,
    status: status as ServiceStatus,
  };
}

const now = Date.now();
const minute = 60_000;

export const projects: Project[] = seeds.map((s) => {
  const r = rng(`${s.name}:deploys`);
  const services = s.services
    .map((spec): Service => {
      const parsed = parseSpec(spec);
      // Something deploying started moments ago; a failure usually follows a recent deploy.
      const deployedMinutes =
        parsed.status === "deploying"
          ? 2
          : parsed.status === "failed"
            ? s.updatedMinutes + Math.round(r() * 90)
            : s.updatedMinutes + Math.round(r() ** 2 * 60 * 24 * 20);
      return {
        id: `${s.name}/${parsed.name}`,
        ...parsed,
        schedule: s.schedules?.[parsed.name],
        deployedAt: new Date(now - deployedMinutes * minute).toISOString(),
      };
    })
    .sort((a, b) => kindOrder[a.kind] - kindOrder[b.kind]);
  const project = {
    id: s.name,
    name: s.name,
    domains: s.domains,
    services,
    createdAt: new Date(now - s.createdDays * 24 * 60 * minute).toISOString(),
    updatedAt: new Date(now - s.updatedMinutes * minute).toISOString(),
  };
  return { ...project, usage: fakeUsage(project) };
});
