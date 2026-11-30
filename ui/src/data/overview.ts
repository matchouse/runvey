// What the project Overview shows besides the services: problems with a fix,
// approvals waiting on a person, server load, backups and recent activity.
// Derived from the fake projects so every project has believable data; the
// control plane will serve the same shapes.
import { kindInfo, projectServers, rng, type Project, type Server, type Service } from "./projects";

const minute = 60_000;
const hour = 60 * minute;
const ago = (ms: number) => new Date(Date.now() - ms).toISOString();

// --- Problems ------------------------------------------------------------------

export type FixAction =
  | { type: "resize"; label: string }
  | { type: "add-variable"; label: string; key: string }
  | { type: "disk"; label: string }
  | { type: "run"; label: string };

export type Problem = {
  service: Service;
  /** Plain words, first thing people read: "pdf is down". */
  title: string;
  /** One or two sentences on why, without jargon. */
  cause: string;
  /** The raw signal behind it, for developers. */
  signal: string;
  since: string;
  fix?: FixAction;
  /** When the last good version was deployed; no rollback for data or one-off jobs. */
  rollbackTo?: string;
};

type Cause = Omit<Problem, "service" | "title" | "since" | "rollbackTo">;

const appCauses: Cause[] = [
  {
    cause: "It ran out of memory and keeps restarting (3 times in the last 10 minutes).",
    signal: "OOMKilled · used 512 MB of 512 MB",
    fix: { type: "resize", label: "Give it 1 GB" },
  },
  {
    cause: "It crashes on start because a setting it needs is missing.",
    signal: "Error: STRIPE_SECRET_KEY is not set · exit code 1",
    fix: { type: "add-variable", label: "Add STRIPE_SECRET_KEY", key: "STRIPE_SECRET_KEY" },
  },
  {
    cause: "The new version doesn't answer its health check, so it never took traffic.",
    signal: "GET /healthz timed out after 30s",
  },
];

function describeProblem(s: Service): Cause {
  if (s.kind === "database") {
    return {
      cause: "Its disk is full, so it can't save anything new.",
      signal: `Volume 40 GB of 40 GB used on ${s.server}`,
      fix: { type: "disk", label: "Add 20 GB" },
    };
  }
  if (s.kind === "cron" || s.kind === "job") {
    return {
      cause: "The last run stopped with an error.",
      signal: "exit code 1 after 12s",
      fix: { type: "run", label: "Run again" },
    };
  }
  const r = rng(s.id);
  return appCauses[Math.floor(r() * appCauses.length)];
}

export function projectProblems(project: Project): Problem[] {
  return project.services
    .filter((s) => s.status === "failed")
    .map((s) => {
      const r = rng(`${s.id}:since`);
      const canRollback = s.kind !== "database" && s.kind !== "job";
      return {
        service: s,
        title: s.kind === "database" ? `${s.name} can't save data` : `${s.name} is down`,
        // Apps broke with their last deploy; a database fills up on its own.
        since: s.kind === "database" ? ago((5 + Math.round(r() * 90)) * minute) : s.deployedAt,
        rollbackTo: canRollback ? ago((2 + Math.round(r() * 30)) * hour) : undefined,
        ...describeProblem(s),
      };
    });
}

/** A short prompt people can paste into their AI tool of choice. */
export function fixPrompt(project: Project, p: Problem) {
  const s = p.service;
  return [
    `My service "${s.name}" (${s.tech.name}, ${kindInfo(s.kind).label.toLowerCase()}) in the Runvey project "${project.name}" is failing on server ${s.server}.`,
    `What happened: ${p.cause}`,
    `Signal: ${p.signal}`,
    `What's the most likely cause in my code or config, and how do I fix it?`,
  ].join("\n");
}

// --- Approvals -----------------------------------------------------------------

export type ActorType = "person" | "ci" | "agent";
export type Actor = {
  name: string;
  type: ActorType;
  /** Profile photo, or the logo of a CI provider or agent. */
  image?: string;
};

export const actors = {
  you: { name: "You", type: "person" },
  priya: { name: "Priya", type: "person" },
  marco: { name: "Marco", type: "person" },
  ci: { name: "GitHub Actions", type: "ci" },
  agent: { name: "claude-code", type: "agent" },
} satisfies Record<string, Actor>;

export type Approval = {
  id: string;
  actor: Actor;
  /** "deploy api to production" */
  action: string;
  /** Set when the approval is for a deploy; it shows up as a release waiting to go out. */
  service?: string;
  detail: string;
  requestedAt: string;
};

// Agents can deploy previews freely; anything touching production waits here.
const approvalsByProject: Record<string, Omit<Approval, "id" | "requestedAt">[]> = {
  "acme-shop": [
    {
      actor: actors.agent,
      action: "deploy api to production",
      service: "api",
      detail: "3 commits · fix cart total rounding · preview passed checks",
    },
  ],
  "commerce-platform": [
    {
      actor: actors.agent,
      action: "change MAX_CONNECTIONS on checkout",
      detail: "20 → 50 in production",
    },
  ],
};

export function projectApprovals(project: Project): Approval[] {
  return (approvalsByProject[project.id] ?? []).map((a, i) => ({
    ...a,
    id: `${project.id}/approval/${i}`,
    requestedAt: ago((3 + i * 7) * minute),
  }));
}

// --- Servers -------------------------------------------------------------------

export type ServerLoad = {
  name: Server;
  region: string;
  /** Latest CPU %, plus the last 24 hours for the sparkline. */
  cpu: number;
  cpuPoints: number[];
  memory: number;
  disk: number;
  /** Services of this project running there. */
  services: number;
};

// Servers are shared between projects, so their load is fixed per server.
const serverBase: Record<Server, { region: string; cpu: number; memory: number; disk: number }> = {
  "fra-1": { region: "Frankfurt", cpu: 32, memory: 48, disk: 41 },
  "fra-2": { region: "Frankfurt", cpu: 71, memory: 64, disk: 87 },
  "ams-1": { region: "Amsterdam", cpu: 44, memory: 52, disk: 58 },
  "nyc-1": { region: "New York", cpu: 23, memory: 39, disk: 62 },
  "sgp-1": { region: "Singapore", cpu: 18, memory: 83, disk: 35 },
};

export const WARN = 80;

export function projectServerLoad(project: Project): ServerLoad[] {
  return projectServers(project).map((name) => {
    const base = serverBase[name];
    const r = rng(`server:${name}`);
    const cpuPoints = Array.from({ length: 24 }, (_, i) =>
      i === 23 ? base.cpu : Math.round(Math.max(2, Math.min(100, base.cpu + (r() - 0.5) * 30))),
    );
    return {
      name,
      ...base,
      cpuPoints,
      services: project.services.filter((s) => s.server === name).length,
    };
  });
}

/** Plain-words warnings for a server, worst first. */
export function serverWarnings(s: ServerLoad) {
  return [
    s.disk >= WARN && `Disk ${s.disk}% full`,
    s.memory >= WARN && `Memory ${s.memory}% used`,
    s.cpu >= WARN && `CPU ${s.cpu}% busy`,
  ].filter((w): w is string => !!w);
}

// --- Backups -------------------------------------------------------------------

export type Backup = {
  service: Service;
  status: "ok" | "failed";
  lastAt: string;
  size: string;
  /** "Daily at 02:00" */
  schedule: string;
};

export function projectBackups(project: Project): Backup[] {
  return project.services
    .filter((s) => s.kind === "database")
    .map((s) => {
      const r = rng(`${s.id}:backup`);
      const failed = s.status === "failed";
      return {
        service: s,
        status: failed ? "failed" : "ok",
        lastAt: ago((failed ? 26 : 1 + Math.round(r() * 20)) * hour),
        size: `${(0.2 + r() * 12).toFixed(1)} GB`,
        schedule: "Daily at 02:00",
      };
    });
}

// --- Activity ------------------------------------------------------------------

export type Activity = {
  id: string;
  actor: Actor;
  /** Sentence after the actor's name: "deployed api". */
  text: string;
  detail?: string;
  at: string;
  /** Whether it can be undone from the Overview. */
  undo?: boolean;
  tone?: "ok" | "failed";
};

const people = [actors.you, actors.priya, actors.marco, actors.ci, actors.agent];
const commits = [
  "fix cart total rounding",
  "add order export",
  "bump deps",
  "faster search results",
  "new checkout copy",
  "retry failed webhooks",
];

export function projectActivity(project: Project): Activity[] {
  const r = rng(`${project.id}:activity`);
  const pick = <T>(list: T[]) => list[Math.floor(r() * list.length)];
  const items: Activity[] = [];

  const deployed = project.services
    .filter((s) => s.kind !== "database")
    .toSorted((a, b) => Date.parse(b.deployedAt) - Date.parse(a.deployedAt))
    .slice(0, 3);
  for (const s of deployed) {
    const failed = s.status === "failed";
    items.push({
      id: `${s.id}:deploy`,
      actor: pick(people),
      text: s.kind === "job" ? `ran ${s.name}` : `deployed ${s.name}`,
      detail: failed ? "failed health check" : `"${pick(commits)}"`,
      at: s.deployedAt,
      undo: !failed && s.kind !== "job",
      tone: failed ? "failed" : "ok",
    });
  }

  const cron = project.services.find((s) => s.kind === "cron");
  if (cron) {
    items.push({
      id: `${cron.id}:run`,
      actor: { name: cron.name, type: "ci" },
      text: "ran on schedule",
      detail: "succeeded in 42s",
      at: ago((1 + Math.round(r() * 8)) * hour),
      tone: "ok",
    });
  }

  const app = project.services.find((s) => s.kind === "web" || s.kind === "private");
  if (app) {
    items.push({
      id: `${app.id}:vars`,
      actor: pick([actors.you, actors.priya]),
      text: `changed 2 variables on ${app.name}`,
      at: ago((2 + Math.round(r() * 20)) * hour),
      undo: true,
    });
  }

  const backup = projectBackups(project)
    .filter((b) => b.status === "ok")
    .toSorted((a, b) => Date.parse(b.lastAt) - Date.parse(a.lastAt))[0];
  if (backup) {
    items.push({
      id: `${backup.service.id}:backup`,
      actor: { name: "Runvey", type: "ci" },
      text: `backed up ${backup.service.name}`,
      detail: backup.size,
      at: backup.lastAt,
      tone: "ok",
    });
  }

  return items.toSorted((a, b) => Date.parse(b.at) - Date.parse(a.at)).slice(0, 5);
}

/** Most recent deploy across the project, for the status sentence. */
export function lastDeploy(project: Project) {
  const s = project.services
    .filter((x) => x.kind !== "database")
    .toSorted((a, b) => Date.parse(b.deployedAt) - Date.parse(a.deployedAt))[0];
  return s && { service: s, at: s.deployedAt, ok: s.status !== "failed" };
}
