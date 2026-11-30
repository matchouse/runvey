// Release history, used on the project's Deployments page and on each
// service's Deployments tab. A row says what went out, who sent it and whether
// it worked; expanding it shows every step per service and, on failure, why.
import * as React from "react";
import { Link } from "@tanstack/react-router";
import {
  Check,
  ChevronDown,
  ChevronRight,
  CircleDashed,
  CircleX,
  Copy,
  Hourglass,
  Info,
  MoreHorizontal,
  RotateCcw,
  RotateCw,
  ScrollText,
  SquareTerminal,
  Wrench,
  X,
} from "lucide-react";
import { cn } from "cn";

import { ActorAvatar } from "@/components/project/actor";
import { RelativeTime } from "@/components/relative-time";
import { formatDuration } from "@/lib/time";
import { Spinner, StatusDot, TechIcon } from "@/components/project/parts";
import { roleAndKind } from "@/components/project/summary";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent } from "@/components/ui/collapsible";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  releaseStatuses,
  type Failure,
  type Release,
  type ReleaseService,
  type ReleaseStatus,
  type Step,
} from "@/data/deployments";
import type { Project } from "@/data/projects";

const statusLabel = Object.fromEntries(releaseStatuses.map((s) => [s.value, s.label])) as Record<
  ReleaseStatus,
  string
>;

function ReleaseIcon({ status }: { status: ReleaseStatus }) {
  switch (status) {
    case "deploying":
      return <Spinner />;
    case "awaiting-approval":
      return <Hourglass className="size-3.5 text-amber-600" />;
    case "failed":
      return <CircleX className="size-4 text-destructive" />;
    case "partial":
      return <StatusDot status="failed" />;
    case "live":
      return <StatusDot status="running" />;
    default:
      return <StatusDot status="stopped" />;
  }
}

export function ReleaseStatusBadge({ release }: { release: Release }) {
  const { status } = release;
  if (release.current) {
    return (
      <Badge variant="outline" className="gap-1.5">
        <StatusDot status={status === "partial" ? "failed" : "running"} />
        {status === "partial" ? "Live · partly failed" : "Live"}
      </Badge>
    );
  }
  return (
    <Badge
      variant={status === "failed" ? "destructive" : "outline"}
      className={cn(
        status === "superseded" && "text-muted-foreground",
        status === "awaiting-approval" && "border-amber-500/40 text-amber-700 dark:text-amber-500",
      )}
    >
      {statusLabel[status]}
    </Badge>
  );
}

function triggerText(r: Release) {
  if (r.trigger === "rollback") return `rolled back to #${r.rollbackOf}`;
  if (r.trigger === "push") return `pushed to ${r.commit.branch}`;
  if (r.trigger === "agent") return `from ${r.commit.branch}`;
  return "deployed manually";
}

export type ReleaseActions = {
  onRollback?: (r: Release) => void;
  onApprove?: (r: Release) => void;
  onReject?: (r: Release) => void;
};

export function ReleaseList({
  team,
  project,
  releases,
  defaultOpen,
  forService,
  actions,
}: {
  team: string;
  project: Project;
  releases: Release[];
  /** Release number to open first, e.g. from a link on the Overview. */
  defaultOpen?: number;
  /** Set on a service's tab, where "current" means that service's live version. */
  forService?: boolean;
  actions: ReleaseActions;
}) {
  // What's serving now: the project's live release, or on a service's tab, the
  // newest release that put a version of that service live. Only releases older
  // than that can be rolled back to.
  const live = forService
    ? releases.findIndex(
        (r) =>
          r.status === "live" ||
          r.status === "partial" ||
          r.status === "superseded" ||
          r.status === "rolled-back",
      )
    : releases.findIndex((r) => r.current);
  const canRollback = (r: Release, i: number) =>
    i > live && (r.status === "superseded" || r.status === "rolled-back");
  // Only the newest of those gets a visible button; older ones have it in their
  // menu, so the list doesn't turn into a wall of buttons.
  const previous = releases.find(canRollback);

  return (
    <ol className="divide-y rounded-xl ring-1 ring-foreground/10">
      {releases.map((r, i) => (
        <ReleaseRow
          key={r.id}
          team={team}
          project={project}
          release={r}
          defaultOpen={r.number === defaultOpen}
          canRollback={canRollback(r, i)}
          prominentRollback={r === previous}
          actions={actions}
        />
      ))}
    </ol>
  );
}

function ReleaseRow({
  team,
  project,
  release: r,
  defaultOpen,
  canRollback,
  prominentRollback,
  actions,
}: {
  team: string;
  project: Project;
  release: Release;
  defaultOpen: boolean;
  canRollback: boolean;
  prominentRollback: boolean;
  actions: ReleaseActions;
}) {
  // Work in progress and anything waiting on a person is always shown open.
  const live = r.status === "deploying" || r.status === "awaiting-approval";
  const [open, setOpen] = React.useState(defaultOpen || live);
  const id = React.useId();
  const variables = r.variables.length;

  return (
    <Collapsible
      open={open}
      onOpenChange={setOpen}
      render={<li />}
      className={cn(live && "bg-muted/30")}
    >
      <div className="relative flex gap-3 px-4 py-3">
        <span className="mt-1 flex size-4 shrink-0 items-center justify-center">
          <ReleaseIcon status={r.status} />
        </span>

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            {/* The title opens the row; it stretches over the whole header. */}
            <button
              type="button"
              aria-expanded={open}
              aria-controls={id}
              onClick={() => setOpen((o) => !o)}
              className="min-w-0 text-left font-medium outline-none after:absolute after:inset-0 focus-visible:underline"
            >
              <span className="mr-2 font-mono text-xs text-muted-foreground">#{r.number}</span>
              {r.trigger === "rollback" ? `Roll back to #${r.rollbackOf}` : r.commit.message}
            </button>
            <ReleaseStatusBadge release={r} />
          </div>

          <p className="flex flex-wrap items-center gap-x-1.5 text-xs text-muted-foreground">
            <ActorAvatar actor={r.actor} className="mr-0.5" />
            <span className="font-medium text-foreground">{r.actor.name}</span>
            <span>{triggerText(r)}</span>
            <span aria-hidden>·</span>
            <span className="font-mono">{r.commit.sha}</span>
            <span aria-hidden>·</span>
            <RelativeTime iso={r.startedAt} className="relative z-10" />
            {r.seconds !== undefined && (
              <>
                <span aria-hidden>·</span>
                <span>took {formatDuration(r.seconds)}</span>
              </>
            )}
          </p>

          <ul className="flex flex-wrap items-center gap-1.5 pt-0.5 text-xs">
            {r.services.map((s) => (
              <li
                key={s.service.id}
                className={cn(
                  "flex items-center gap-1 rounded-md border px-1.5 py-0.5",
                  s.outcome === "failed" && "border-destructive/40 text-destructive",
                )}
              >
                <TechIcon tech={s.service.tech} className="size-3.5 ring-0 [&_svg]:size-2.5" />
                {s.service.name}
              </li>
            ))}
            {variables > 0 && (
              <li className="text-muted-foreground">
                + {variables} {variables === 1 ? "variable" : "variables"}
              </li>
            )}
            {r.unchanged.length > 0 && (
              <li className="text-muted-foreground">· {r.unchanged.length} unchanged</li>
            )}
          </ul>
        </div>

        <div className="relative z-10 flex shrink-0 items-start gap-1">
          <RowActions
            release={r}
            project={project}
            canRollback={canRollback}
            prominentRollback={prominentRollback}
            actions={actions}
          />
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={open ? "Hide details" : "Show details"}
            aria-expanded={open}
            aria-controls={id}
            onClick={() => setOpen((o) => !o)}
          >
            <ChevronDown className={cn("transition-transform", open && "rotate-180")} />
          </Button>
        </div>
      </div>

      <CollapsibleContent id={id}>
        <ReleaseDetail team={team} project={project} release={r} />
      </CollapsibleContent>
    </Collapsible>
  );
}

function RowActions({
  release: r,
  project,
  canRollback,
  prominentRollback,
  actions,
}: {
  release: Release;
  project: Project;
  canRollback: boolean;
  prominentRollback: boolean;
  actions: ReleaseActions;
}) {
  if (r.status === "awaiting-approval") {
    return (
      <div className="flex flex-wrap justify-end gap-1">
        <Button size="sm" onClick={() => actions.onApprove?.(r)}>
          <Check />
          Approve
        </Button>
        <Button size="sm" variant="outline" onClick={() => actions.onReject?.(r)}>
          <X />
          Reject
        </Button>
      </div>
    );
  }

  const cli = canRollback
    ? `runvey rollback --project ${project.name} --to ${r.number}`
    : `runvey deploy --project ${project.name} --release ${r.number}`;

  return (
    <>
      {canRollback && prominentRollback && actions.onRollback && (
        <Button
          size="sm"
          variant="outline"
          className="hidden sm:inline-flex"
          onClick={() => actions.onRollback?.(r)}
        >
          <RotateCcw />
          Roll back to this
        </Button>
      )}
      {r.status === "failed" && (
        <Button size="sm" variant="outline" className="hidden sm:inline-flex">
          <RotateCw />
          Retry
        </Button>
      )}
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button variant="ghost" size="icon-sm" aria-label={`Actions for release #${r.number}`}>
              <MoreHorizontal />
            </Button>
          }
        />
        <DropdownMenuContent align="end" className="min-w-48">
          {canRollback && actions.onRollback && (
            <DropdownMenuItem onClick={() => actions.onRollback?.(r)}>
              <RotateCcw />
              Roll back to this
            </DropdownMenuItem>
          )}
          {r.status === "failed" && (
            <DropdownMenuItem>
              <RotateCw />
              Retry
            </DropdownMenuItem>
          )}
          <DropdownMenuItem>
            <ScrollText />
            Build logs
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => navigator.clipboard?.writeText(r.commit.sha)}>
            <Copy />
            Copy commit
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => navigator.clipboard?.writeText(cli)}>
            <SquareTerminal />
            Copy as CLI command
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}

// --- Detail --------------------------------------------------------------------

function ReleaseDetail({
  team,
  project,
  release: r,
}: {
  team: string;
  project: Project;
  release: Release;
}) {
  const ranFirst = r.services.find((s) => s.service.kind === "job");
  const unchanged = r.unchanged.filter((s) => s.kind !== "database");

  return (
    <div className="space-y-4 border-t bg-muted/20 px-4 py-4 sm:pl-11">
      {r.failure && <FailureBox failure={r.failure} />}

      {r.status === "deploying" && (
        <Note>
          The old version keeps serving until the new one passes its health check. If it fails,
          Runvey keeps the old version — nobody sees an error.
        </Note>
      )}
      {r.status === "awaiting-approval" && (
        <Note>
          {r.actor.name} is an AI agent. It can deploy previews on its own, but changes to
          production wait for a person.
        </Note>
      )}

      <section className="space-y-2">
        <h3 className="text-xs font-medium text-muted-foreground">
          {r.services.length === 1 ? "1 service" : `${r.services.length} services`}
          {ranFirst && r.services.length > 1 && ` · ${ranFirst.service.name} runs first`}
        </h3>
        <ul className="space-y-3">
          {r.services.map((s) => (
            <ServicePipeline key={s.service.id} team={team} project={project} item={s} />
          ))}
        </ul>
      </section>

      {r.variables.length > 0 && (
        <section className="space-y-1.5">
          <h3 className="text-xs font-medium text-muted-foreground">Variables changed</h3>
          <ul className="flex flex-wrap gap-1.5">
            {r.variables.map((v) => (
              <li key={v}>
                <Badge variant="secondary" className="font-mono">
                  {v}
                </Badge>
              </li>
            ))}
          </ul>
        </section>
      )}

      {unchanged.length > 0 && (
        <p className="text-xs text-muted-foreground">
          <span className="font-medium">Not rebuilt:</span>{" "}
          {unchanged
            .slice(0, 8)
            .map((s) => s.name)
            .join(", ")}
          {unchanged.length > 8 && ` and ${unchanged.length - 8} more`}. Databases are never touched
          by a deploy.
        </p>
      )}
    </div>
  );
}

function Note({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex gap-2 text-xs text-muted-foreground">
      <Info className="mt-px size-3.5 shrink-0" />
      <span>{children}</span>
    </p>
  );
}

function ServicePipeline({
  team,
  project,
  item: s,
}: {
  team: string;
  project: Project;
  item: ReleaseService;
}) {
  return (
    <li className="space-y-2">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <TechIcon tech={s.service.tech} className="size-5 ring-0" />
        <Link
          to="/$team/$project/services/$service"
          params={{ team, project: project.id, service: s.service.name }}
          className="font-medium hover:underline"
        >
          {s.service.name}
        </Link>
        <span className="text-xs text-muted-foreground">{roleAndKind(s.service)}</span>
        <span className="font-mono text-xs text-muted-foreground">
          {s.from ? (
            <>
              {s.from} → <span className="text-foreground">{s.to}</span>
            </>
          ) : (
            <>new · {s.to}</>
          )}
        </span>
      </div>
      <ol className="flex flex-wrap items-center gap-x-1 gap-y-1.5 pl-7 text-xs">
        {s.steps.map((step, i) => (
          <React.Fragment key={step.label}>
            {i > 0 && <ChevronRight aria-hidden className="size-3 text-muted-foreground/60" />}
            <StepChip step={step} />
          </React.Fragment>
        ))}
      </ol>
      {s.failure && (
        <div className="pl-7">
          <FailureBox failure={s.failure} />
        </div>
      )}
    </li>
  );
}

const stepText: Record<Step["status"], string> = {
  done: "done",
  running: "in progress",
  failed: "failed",
  pending: "waiting",
  skipped: "skipped",
};

function StepChip({ step }: { step: Step }) {
  return (
    <li
      className={cn(
        "flex items-center gap-1 rounded-md px-1.5 py-0.5",
        step.status === "done" && "text-foreground",
        step.status === "running" && "bg-amber-500/10 text-amber-800 dark:text-amber-400",
        step.status === "failed" && "bg-destructive/10 text-destructive",
        (step.status === "pending" || step.status === "skipped") && "text-muted-foreground",
      )}
    >
      {step.status === "done" && <Check className="size-3 text-emerald-600" />}
      {step.status === "running" && <Spinner />}
      {step.status === "failed" && <CircleX className="size-3" />}
      {(step.status === "pending" || step.status === "skipped") && (
        <CircleDashed className="size-3" />
      )}
      <span className={cn(step.status === "skipped" && "line-through")}>{step.label}</span>
      {step.seconds !== undefined && step.status === "done" && (
        <span className="text-muted-foreground tabular-nums">{formatDuration(step.seconds)}</span>
      )}
      <span className="sr-only">({stepText[step.status]})</span>
    </li>
  );
}

/** Plain reason first, the fix next to it, the raw log underneath. */
function FailureBox({ failure }: { failure: Failure }) {
  return (
    <div className="space-y-2 rounded-lg border border-destructive/30 bg-destructive/5 p-3">
      <p className="font-medium text-destructive">{failure.summary}</p>
      <p className="text-sm">{failure.detail}</p>
      {failure.fix && (
        <Button size="sm" variant="outline">
          <Wrench />
          {failure.fix}
        </Button>
      )}
      {failure.command && <FixCommand command={failure.command} />}
      <pre className="max-h-40 overflow-auto rounded-md bg-background p-2 font-mono text-[11px] leading-relaxed text-muted-foreground ring-1 ring-foreground/10">
        {failure.log.join("\n")}
      </pre>
    </div>
  );
}

function FixCommand({ command }: { command: string }) {
  const [copied, setCopied] = React.useState(false);
  React.useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(t);
  }, [copied]);

  return (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      <span className="text-muted-foreground">To fix, run:</span>
      <code className="rounded bg-background px-1.5 py-0.5 font-mono text-xs ring-1 ring-foreground/10">
        {command}
      </code>
      <Button
        size="xs"
        variant="ghost"
        onClick={() =>
          navigator.clipboard?.writeText(command).then(
            () => setCopied(true),
            () => {},
          )
        }
      >
        {copied ? <Check /> : <Copy />}
        {copied ? "Copied" : "Copy"}
      </Button>
    </div>
  );
}
