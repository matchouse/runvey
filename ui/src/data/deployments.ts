// Releases: every deploy creates one. A release is a snapshot of the whole
// project — each service's version plus variables — so it can be rolled back as
// a unit or one service at a time. Only services with changes are rebuilt; the
// rest carry over unchanged.
//
// Built from the fake projects so it lines up with the Overview: the newest
// releases are the services' real `deployedAt`, deploying services are in the
// release that's in progress, and approvals waiting on a person are on top.
import { actors, projectApprovals, projectProblems, type Actor } from "./overview";
import { rng, type Project, type Service, type ServiceKind } from "./projects";

export type StepStatus = "done" | "running" | "failed" | "pending" | "skipped";
export type Step = { label: string; status: StepStatus; seconds?: number };

export type Failure = {
  /** First thing people read, in plain words. */
  summary: string;
  detail: string;
  /** A one-click fix in Runvey, e.g. "Add STRIPE_SECRET_KEY". */
  fix?: string;
  /** A command to run in the repo instead, shown with a copy button. */
  command?: string;
  /** Last lines of the build or runtime log. */
  log: string[];
};

export type ServiceOutcome = "live" | "running" | "failed" | "queued" | "skipped";

export type ReleaseService = {
  service: Service;
  /** Version before this release; missing for a brand-new service. */
  from?: string;
  to: string;
  outcome: ServiceOutcome;
  steps: Step[];
  failure?: Failure;
};

export type ReleaseStatus =
  | "awaiting-approval"
  | "deploying"
  | "live"
  | "partial"
  | "failed"
  | "superseded"
  | "rolled-back";

export type Release = {
  id: string;
  number: number;
  status: ReleaseStatus;
  /** The release serving traffic right now. */
  current: boolean;
  actor: Actor;
  trigger: "push" | "manual" | "rollback" | "agent";
  commit: { sha: string; message: string; branch: string };
  startedAt: string;
  /** Total time, once finished. */
  seconds?: number;
  /** Only the services this release changed; the rest are carried over. */
  services: ReleaseService[];
  unchanged: Service[];
  variables: string[];
  /** For rollbacks: the release it went back to. */
  rollbackOf?: number;
  /** When it failed as a whole, why — and that nothing changed for users. */
  failure?: Failure;
};

export const releaseStatuses: { value: ReleaseStatus; label: string }[] = [
  { value: "awaiting-approval", label: "Waiting for approval" },
  { value: "deploying", label: "Deploying" },
  { value: "live", label: "Live" },
  { value: "partial", label: "Partly failed" },
  { value: "failed", label: "Failed" },
  { value: "superseded", label: "Previous" },
  { value: "rolled-back", label: "Rolled back" },
];

// --- Steps per kind ------------------------------------------------------------

// What a deploy does for each kind, in order. Zero downtime comes from the last
// two steps: the old version keeps serving until the new one passes its check.
const stepsByKind: Record<ServiceKind, string[]> = {
  web: ["Build", "Start", "Health check", "Switch traffic"],
  private: ["Build", "Start", "Health check", "Switch traffic"],
  worker: ["Build", "Start", "Replace old workers"],
  static: ["Build", "Upload", "Go live"],
  cron: ["Build", "Update schedule"],
  job: ["Build", "Run"],
  database: ["Pull image", "Restart"],
};

const typicalSeconds: Record<string, [number, number]> = {
  Build: [25, 140],
  "Pull image": [4, 20],
  Start: [2, 9],
  Upload: [3, 12],
  "Health check": [3, 15],
  "Switch traffic": [1, 2],
  "Replace old workers": [5, 20],
  "Go live": [1, 3],
  "Update schedule": [1, 2],
  Run: [4, 40],
  Restart: [5, 15],
};

function steps(
  kind: ServiceKind,
  r: () => number,
  /** Index of the step that is running or failed; everything before is done. */
  stopAt?: { index: number; status: "running" | "failed" },
): Step[] {
  return stepsByKind[kind].map((label, i) => {
    const [lo, hi] = typicalSeconds[label];
    const seconds = Math.round(lo + r() * (hi - lo));
    if (!stopAt || i < stopAt.index) return { label, status: "done", seconds };
    if (i === stopAt.index) return { label, status: stopAt.status };
    return { label, status: stopAt.status === "failed" ? "skipped" : "pending" };
  });
}

export const totalSeconds = (s: Step[]) => s.reduce((a, x) => a + (x.seconds ?? 0), 0);

// --- Failures --------------------------------------------------------------------

const buildFailure = (s: Service): Failure => ({
  summary: `Build failed: ${s.name} imports a package that isn't installed`,
  detail:
    'The code uses "stripe" but it\'s not in package.json, so the build stopped. Nothing changed for users — the previous version kept serving.',
  command: "npm install stripe",
  log: [
    "#12 [build 4/6] RUN npm run build",
    "#12 3.214 > build",
    "#12 3.215 > tsc && vite build",
    "#12 9.871 src/billing/checkout.ts(3,24): error TS2307: Cannot find module 'stripe'",
    '#12 ERROR: process "/bin/sh -c npm run build" did not complete successfully: exit code: 2',
  ],
});

const healthFailure = (s: Service): Failure =>
  s.kind === "worker"
    ? {
        summary: `${s.name}'s new workers crashed on start`,
        detail: "The new version exited right after starting, so the old workers kept running.",
        log: [
          `[${s.name}] connecting to queue…`,
          `[${s.name}] Error: connect ECONNREFUSED 10.0.2.14:5672`,
          "[runvey] new worker exited with code 1 (3 attempts)",
          "[runvey] keeping previous workers",
        ],
      }
    : {
        summary: `${s.name} didn't pass its health check`,
        detail:
          "The new version started but never answered on /healthz, so traffic stayed on the old version.",
        log: [
          `[${s.name}] listening on :8080`,
          "[runvey] health check GET /healthz → timeout after 10s (1/3)",
          "[runvey] health check GET /healthz → timeout after 10s (2/3)",
          "[runvey] health check GET /healthz → timeout after 10s (3/3)",
          "[runvey] keeping previous version, stopping new container",
        ],
      };

const missingVarFailure = (s: Service): Failure => ({
  summary: `${s.name} crashed on start: STRIPE_SECRET_KEY is missing`,
  detail: "The app exits right away because a setting it needs isn't set for this environment.",
  fix: "Add STRIPE_SECRET_KEY in Variables",
  log: [
    `[${s.name}] starting…`,
    `[${s.name}] Error: STRIPE_SECRET_KEY is not set`,
    `[${s.name}]     at loadConfig (/app/dist/config.js:14:11)`,
    "[runvey] container exited with code 1",
  ],
});

/** Plain-words failure for a service the Overview shows as broken by its last deploy. */
function failureFor(project: Project, s: Service): Failure | undefined {
  const problem = projectProblems(project).find((p) => p.service.id === s.id);
  if (!problem || problem.fix?.type === "resize" || s.kind === "database") return undefined;
  return problem.fix?.type === "add-variable" ? missingVarFailure(s) : healthFailure(s);
}

// --- Building the history ----------------------------------------------------------

const messages = [
  "fix cart total rounding",
  "add order export",
  "bump dependencies",
  "faster search results",
  "new checkout copy",
  "retry failed webhooks",
  "cache product images",
  "log slow queries",
  "dark mode for emails",
  "handle empty carts",
  "rate limit login",
  "update pricing page",
];
const variableKeys = [
  "STRIPE_SECRET_KEY",
  "SENTRY_DSN",
  "LOG_LEVEL",
  "FEATURE_NEW_CHECKOUT",
  "SMTP_HOST",
  "CACHE_TTL",
];
const people = [actors.you, actors.priya, actors.marco, actors.ci, actors.agent];

const minute = 60_000;
const hex = (r: () => number) =>
  Array.from({ length: 7 }, () => "0123456789abcdef"[Math.floor(r() * 16)]).join("");

function triggerOf(actor: Actor): Release["trigger"] {
  if (actor.type === "agent") return "agent";
  if (actor.type === "ci") return "push";
  return "manual";
}

const HISTORY = 14;

export function projectReleases(project: Project): Release[] {
  const r = rng(`${project.id}:releases`);
  const pick = <T>(list: T[]) => list[Math.floor(r() * list.length)];
  const deployable = project.services.filter((s) => s.kind !== "database");
  const job = project.services.find((s) => s.kind === "job");
  // Current version of every service, walked backwards as we go back in time.
  const version = new Map(project.services.map((s) => [s.id, hex(r)]));

  type Draft = Omit<Release, "id" | "number" | "status" | "current" | "unchanged"> & {
    status?: ReleaseStatus;
  };
  const drafts: Draft[] = [];

  const change = (
    s: Service,
    outcome: ServiceOutcome,
    stopAt?: Parameters<typeof steps>[2],
    failure?: Failure,
  ): ReleaseService => {
    const to = version.get(s.id)!;
    const from = hex(r);
    version.set(s.id, from); // older releases see the previous version
    return { service: s, from, to, outcome, steps: steps(s.kind, r, stopAt), failure };
  };

  // 1. Waiting for approval: an agent's deploy that a person has to let through.
  for (const a of projectApprovals(project)) {
    const s = a.service && project.services.find((x) => x.name === a.service);
    if (!s) continue;
    drafts.push({
      status: "awaiting-approval",
      actor: a.actor,
      trigger: "agent",
      commit: {
        sha: hex(r),
        message: "fix cart total rounding",
        branch: "claude/fix-cart-rounding",
      },
      startedAt: a.requestedAt,
      services: [
        {
          service: s,
          from: version.get(s.id),
          to: hex(r),
          outcome: "queued",
          steps: stepsByKind[s.kind].map((label) => ({ label, status: "pending" })),
        },
      ],
      variables: [],
    });
  }

  // 2. Recent releases come from the services' real deploy times, so they match
  //    the Overview; services deployed within 5 minutes of each other share one.
  const recent = deployable
    .filter((s) => s.kind !== "job")
    .toSorted((a, b) => Date.parse(b.deployedAt) - Date.parse(a.deployedAt))
    .slice(0, 6);
  const groups: Service[][] = [];
  for (const s of recent) {
    const last = groups.at(-1);
    if (last && Math.abs(Date.parse(last[0].deployedAt) - Date.parse(s.deployedAt)) < 5 * minute)
      last.push(s);
    else groups.push([s]);
  }

  for (const group of groups) {
    const actor = pick(people);
    const services = group.map((s) => {
      if (s.status === "deploying") {
        // Build and start done; waiting on the health check.
        return change(s, "running", { index: 2, status: "running" });
      }
      const failure = s.status === "failed" ? failureFor(project, s) : undefined;
      if (failure) {
        const index = failure.summary.includes("health") ? 2 : 1;
        return change(s, "failed", { index, status: "failed" }, failure);
      }
      return change(s, "live");
    });
    // Migrations run first when an app that talks to the database changes.
    const touchesData = group.some((s) => s.kind === "web" || s.kind === "private");
    if (job && touchesData && !group.includes(job) && r() < 0.3) {
      services.unshift(change(job, "live"));
    }
    drafts.push({
      actor,
      trigger: triggerOf(actor),
      commit: { sha: hex(r), message: pick(messages), branch: "main" },
      startedAt: group.at(-1)!.deployedAt,
      seconds: services.some((s) => s.outcome === "running")
        ? undefined
        : Math.max(...services.map((s) => totalSeconds(s.steps))),
      services,
      variables: r() < 0.3 ? [pick(variableKeys)] : [],
    });
  }

  // 3. Older history: one or two services per release, with the odd failed build
  //    and a rollback, spaced out by hours or days.
  let at = Date.parse(drafts.at(-1)?.startedAt ?? new Date().toISOString());
  // Jobs only ever run as part of an app's release, never on their own.
  const apps = deployable.filter((s) => s.kind !== "job");
  while (drafts.length < HISTORY && apps.length) {
    at -= (20 + r() ** 2 * 60 * 30) * minute;
    const actor = pick(people);
    const roll = r();
    // Every history has at least one failed build, so the failure view is always reachable.
    const forceFailure = drafts.length >= 5 && !drafts.some((d) => d.failure);

    // At most two failed builds, never back to back — a history full of red reads wrong.
    const failures = drafts.filter((d) => d.failure).length;
    const randomFailure = roll < 0.1 && failures < 2 && !drafts.at(-1)?.failure;
    if (randomFailure || forceFailure) {
      // A build that failed: nothing went out, so versions don't move.
      const s = pick(apps);
      const failure = buildFailure(s);
      drafts.push({
        status: "failed",
        actor,
        trigger: triggerOf(actor),
        commit: { sha: hex(r), message: pick(messages), branch: "main" },
        startedAt: new Date(at).toISOString(),
        seconds: 41,
        services: [
          {
            service: s,
            from: version.get(s.id),
            to: hex(r),
            outcome: "failed",
            // The reason is shown once, on the release, not again under the service.
            steps: steps(s.kind, r, { index: 0, status: "failed" }),
          },
        ],
        variables: [],
        failure,
      });
      continue;
    }

    const count = r() < 0.7 ? 1 : 2;
    const chosen = [...new Set(Array.from({ length: count }, () => pick(apps)))];
    const services = chosen.map((s) => change(s, "live"));
    drafts.push({
      status: roll > 0.92 ? "rolled-back" : undefined,
      actor,
      trigger: triggerOf(actor),
      commit: { sha: hex(r), message: pick(messages), branch: "main" },
      startedAt: new Date(at).toISOString(),
      seconds: Math.max(...services.map((s) => totalSeconds(s.steps))),
      services,
      variables:
        r() < 0.25
          ? [pick(variableKeys), pick(variableKeys)].filter((v, i, a) => a.indexOf(v) === i)
          : [],
    });
  }

  // Number them oldest → newest and work out which one is serving traffic.
  const first = 100 + Math.floor(rng(project.id)() * 300);
  let currentFound = false;
  return drafts.map((d, i): Release => {
    const number = first + drafts.length - i;
    const changed = new Set(d.services.map((s) => s.service.id));
    let status = d.status;
    if (!status) {
      const outcomes = d.services.map((s) => s.outcome);
      if (outcomes.includes("running")) status = "deploying";
      else if (outcomes.every((o) => o === "failed")) status = "failed";
      else if (outcomes.includes("failed")) status = "partial";
      else status = currentFound ? "superseded" : "live";
    }
    const current = !currentFound && (status === "live" || status === "partial");
    if (current) currentFound = true;
    return {
      ...d,
      id: `${project.id}/release/${number}`,
      number,
      status,
      current,
      unchanged: project.services.filter((s) => !changed.has(s.id)),
    };
  });
}

/** What rolling back to `target` would change: each service's version now → then. */
export function rollbackPlan(releases: Release[], target: Release) {
  const index = releases.indexOf(target);
  const newer = releases
    .slice(0, index)
    .filter((r) => r.status !== "awaiting-approval" && r.status !== "failed");
  const changes = new Map<string, { service: Service; from: string; to: string }>();
  // Walk from newest to the target: the first time a service appears gives
  // its current version; its oldest `from` is the version it goes back to.
  for (const r of newer) {
    for (const s of r.services) {
      if (s.outcome === "failed" || s.outcome === "queued") continue;
      const existing = changes.get(s.service.id);
      if (existing) existing.to = s.from ?? existing.to;
      else changes.set(s.service.id, { service: s.service, from: s.to, to: s.from ?? s.to });
    }
  }
  const variables = [...new Set(newer.flatMap((r) => r.variables))];
  return { services: [...changes.values()], variables };
}
