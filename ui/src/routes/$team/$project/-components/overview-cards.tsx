// The small cards under "Needs attention": traffic, recent activity, servers
// and backups. Each answers one question and links to the page with the detail.
import type * as React from "react";
import { Link } from "@tanstack/react-router";
import { ChevronRight, CircleCheck, CircleX, Undo2 } from "lucide-react";
import { cn } from "cn";

import { ActorAvatar } from "@/components/project/actor";
import { RelativeTime } from "@/components/relative-time";
import { TechIcon } from "@/components/project/parts";
import { Sparkline } from "@/components/project/usage";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { serverWarnings, WARN, type Activity, type Backup, type ServerLoad } from "@/data/overview";
import type { Project } from "@/data/projects";

type Params = { team: string; project: string };

const compact = new Intl.NumberFormat(undefined, { notation: "compact", maximumFractionDigits: 1 });

function CardLink({ children, ...link }: { children: React.ReactNode } & LinkTarget) {
  return (
    <CardAction>
      <Link
        {...link}
        className="flex items-center gap-0.5 text-xs text-muted-foreground hover:text-foreground"
      >
        {children}
        <ChevronRight className="size-3" />
      </Link>
    </CardAction>
  );
}

type LinkTarget = {
  to:
    | "/$team/$project/metrics"
    | "/$team/$project/deployments"
    | "/$team/$project/servers"
    | "/$team/$project/backups";
  params: Params;
};

// --- Traffic -------------------------------------------------------------------

export function TrafficCard({ project, params }: { project: Project; params: Params }) {
  const usage = project.usage;
  const cpu = usage?.metric === "cpu";
  const errors = usage?.errorRate ?? 0;
  const bad = errors >= 0.05;
  const pct =
    usage?.previous !== undefined
      ? Math.round(((usage.current - usage.previous) / usage.previous) * 100)
      : undefined;

  return (
    <Card size="sm" className="lg:col-span-2">
      <CardHeader>
        <CardTitle className="text-sm">{cpu ? "CPU" : "Traffic"}</CardTitle>
        <CardLink to="/$team/$project/metrics" params={params}>
          Metrics
        </CardLink>
      </CardHeader>
      <CardContent>
        {!usage ? (
          <p className="text-muted-foreground">Nothing is running, so there's no traffic.</p>
        ) : (
          <div className="space-y-3">
            <dl className="flex flex-wrap gap-x-8 gap-y-2">
              <Stat label={cpu ? "Busiest service now" : "Requests · 24h"}>
                {cpu ? `${usage.current}%` : compact.format(usage.current)}
                {pct !== undefined && pct !== 0 && (
                  <span className="ml-1.5 text-xs font-normal text-muted-foreground">
                    {pct > 0 ? "+" : "−"}
                    {Math.abs(pct)}% vs yesterday
                  </span>
                )}
              </Stat>
              {!cpu && (
                <Stat label="Errors">
                  <span className={cn(bad && "text-destructive")}>
                    {(errors * 100).toFixed(errors < 0.01 ? 1 : 0)}%
                  </span>
                </Stat>
              )}
              <Stat label="Domains">{project.domains.length}</Stat>
            </dl>
            <Sparkline
              points={usage.points}
              max={cpu ? 100 : undefined}
              label={cpu ? "CPU, last 24 hours" : "Requests per hour, last 24 hours"}
              className={cn("h-14 w-full", bad ? "text-destructive" : "text-foreground/60")}
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function Stat({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-lg font-semibold tabular-nums">{children}</dd>
    </div>
  );
}

// --- Activity ------------------------------------------------------------------

export function ActivityCard({ items, params }: { items: Activity[]; params: Params }) {
  return (
    <Card size="sm" className="lg:row-span-2">
      <CardHeader>
        <CardTitle className="text-sm">Recently</CardTitle>
        <CardLink to="/$team/$project/deployments" params={params}>
          All
        </CardLink>
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <p className="text-muted-foreground">Nothing has happened yet.</p>
        ) : (
          <ol className="space-y-3">
            {items.map((a) => {
              return (
                <li key={a.id} className="flex gap-2.5">
                  <ActorAvatar actor={a.actor} />
                  <div className="min-w-0 flex-1">
                    <p className="leading-snug">
                      <span className="font-medium">{a.actor.name}</span> {a.text}
                      {a.tone === "failed" && (
                        <CircleX className="ml-1 inline size-3.5 align-[-2px] text-destructive" />
                      )}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      <RelativeTime iso={a.at} />
                      {a.detail && <> · {a.detail}</>}
                    </p>
                  </div>
                  {a.undo && (
                    <Button
                      size="xs"
                      variant="ghost"
                      className="shrink-0 text-muted-foreground"
                      aria-label={`Undo: ${a.actor.name} ${a.text}`}
                    >
                      <Undo2 />
                      Undo
                    </Button>
                  )}
                </li>
              );
            })}
          </ol>
        )}
      </CardContent>
    </Card>
  );
}

// --- Servers -------------------------------------------------------------------

export function ServersCard({ servers, params }: { servers: ServerLoad[]; params: Params }) {
  return (
    <Card size="sm">
      <CardHeader>
        <CardTitle className="text-sm">Servers</CardTitle>
        <CardLink to="/$team/$project/servers" params={params}>
          Placement
        </CardLink>
      </CardHeader>
      <CardContent>
        <ul className="space-y-3">
          {servers.map((s) => {
            const warnings = serverWarnings(s);
            return (
              <li key={s.name} className="space-y-1">
                <div className="flex items-center gap-2">
                  <div className="min-w-0 flex-1">
                    <span className="font-mono font-medium">{s.name}</span>
                    <span className="ml-1.5 text-xs text-muted-foreground">
                      {s.region} · {s.services} {s.services === 1 ? "service" : "services"}
                    </span>
                  </div>
                  <Sparkline
                    points={s.cpuPoints}
                    max={100}
                    label={`${s.name} CPU, last 24 hours`}
                    className={cn(
                      "h-5 w-14",
                      s.cpu >= WARN ? "text-amber-600" : "text-foreground/50",
                    )}
                  />
                </div>
                <p className="flex gap-3 text-xs text-muted-foreground tabular-nums">
                  <Meter label="CPU" value={s.cpu} />
                  <Meter label="Memory" value={s.memory} />
                  <Meter label="Disk" value={s.disk} />
                </p>
                {warnings.length > 0 && <p className="sr-only">Warning: {warnings.join(", ")}</p>}
              </li>
            );
          })}
        </ul>
      </CardContent>
    </Card>
  );
}

function Meter({ label, value }: { label: string; value: number }) {
  const high = value >= WARN;
  return (
    <span className={cn(high && "font-medium text-amber-700 dark:text-amber-500")}>
      {label} {value}%
    </span>
  );
}

// --- Backups -------------------------------------------------------------------

export function BackupsCard({ backups, params }: { backups: Backup[]; params: Params }) {
  return (
    <Card size="sm">
      <CardHeader>
        <CardTitle className="text-sm">Backups</CardTitle>
        <CardLink to="/$team/$project/backups" params={params}>
          Restore
        </CardLink>
      </CardHeader>
      <CardContent>
        {backups.length === 0 ? (
          <p className="text-muted-foreground">
            No databases in this project, so there's nothing to back up.
          </p>
        ) : (
          <div className="space-y-3">
            <ul className="space-y-2">
              {backups.map((b) => (
                <li key={b.service.id} className="flex items-center gap-2">
                  <TechIcon tech={b.service.tech} className="size-5 ring-0" />
                  <span className="min-w-0 flex-1 truncate font-medium">{b.service.name}</span>
                  <span
                    className={cn(
                      "flex items-center gap-1 text-xs",
                      b.status === "failed" ? "text-destructive" : "text-muted-foreground",
                    )}
                  >
                    {b.status === "failed" ? (
                      <CircleX className="size-3.5" />
                    ) : (
                      <CircleCheck className="size-3.5 text-emerald-600" />
                    )}
                    {b.status === "failed" ? "Failed" : <RelativeTime iso={b.lastAt} />}
                    <span className="text-muted-foreground">· {b.size}</span>
                  </span>
                </li>
              ))}
            </ul>
            <p className="text-xs text-muted-foreground">{backups[0].schedule}, kept 14 days</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
