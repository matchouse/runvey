// Small pieces shared by the card and table views.
import * as React from "react";
import { Copy, ExternalLink, MoreHorizontal, RotateCw, Settings, Trash2 } from "lucide-react";
import { cn } from "cn";

import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
} from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

import {
  projectStatus,
  type Project,
  type ProjectStatus,
  type Service,
  type ServiceStatus,
  type Tech,
  kindInfo,
  serviceGroups,
  type ServiceKind,
} from "@/data/projects";

import { serviceStatusLabel } from "./summary";

const dot: Record<ProjectStatus | ServiceStatus, string> = {
  healthy: "bg-emerald-500",
  running: "bg-emerald-500",
  deploying: "bg-amber-500",
  degraded: "bg-destructive",
  failed: "bg-destructive",
  stopped: "bg-muted-foreground/50",
};

export function StatusDot({
  status,
  className,
}: {
  status: ProjectStatus | ServiceStatus;
  className?: string;
}) {
  return (
    <span aria-hidden className={cn("size-2 shrink-0 rounded-full", dot[status], className)} />
  );
}

// The only moving status on the page: a slow ring for work in progress.
// With "reduce motion" on it falls back to a static amber dot (WCAG 2.2.2).
export function Spinner() {
  return (
    <span
      aria-hidden
      className="size-2.5 shrink-0 rounded-full border-[1.5px] border-amber-500 bg-amber-500 animation-duration-[1.5s] motion-safe:animate-spin motion-safe:border-t-transparent motion-safe:bg-transparent"
    />
  );
}

/** "Healthy" / "Deploying 1/5" / "2 of 7 failing" / "Stopped", derived from the services. */
export function HealthBadge({ project }: { project: Project }) {
  const status = projectStatus(project);
  const total = project.services.length;
  const count = (s: ServiceStatus) => project.services.filter((x) => x.status === s).length;
  const label = {
    healthy: total > 1 ? `All ${total} healthy` : "Healthy",
    deploying: `Deploying ${count("deploying")}/${total}`,
    degraded: `${count("failed")} of ${total} failing`,
    stopped: "Stopped",
  }[status];
  return (
    <Badge variant={status === "degraded" ? "destructive" : "outline"} className="gap-1.5">
      {status === "deploying" ? <Spinner /> : <StatusDot status={status} />}
      {label}
    </Badge>
  );
}

export function ServiceStatusBadge({
  status,
  kind,
}: {
  status: ServiceStatus;
  kind?: ServiceKind;
}) {
  return (
    <Badge variant={status === "failed" ? "destructive" : "outline"} className="gap-1.5">
      {status === "deploying" ? <Spinner /> : <StatusDot status={status} />}
      {serviceStatusLabel(status, kind)}
    </Badge>
  );
}

// Near-black brand colors disappear on a dark background, so those use the foreground.
function isDark(hex: string) {
  const n = parseInt(hex.replace("#", ""), 16);
  return 0.2126 * ((n >> 16) & 255) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255) < 60;
}

/** Sets `--brand` to the tech's color, for `text-(--brand)`. */
function brandStyle(tech: Tech) {
  return {
    "--brand": isDark(tech.color) ? "var(--foreground)" : tech.color,
  } as React.CSSProperties;
}

export function TechIcon({ tech, className }: { tech: Tech; className?: string }) {
  const Icon = tech.icon;
  return (
    <span
      style={brandStyle(tech)}
      className={cn(
        "flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-(--brand) ring-2 ring-card",
        className,
      )}
    >
      <Icon size={14} />
    </span>
  );
}

// Problems first, so a failing service is never hidden behind "+N".
// Array.sort is stable, so the frontend → data order holds within each group.
const statusOrder: Record<ServiceStatus, number> = {
  failed: 0,
  deploying: 1,
  running: 2,
  stopped: 3,
};

/** Overlapping service icons; failing services get a red dot. Hover shows the service. */
export function ServiceStack({ services, max = 5 }: { services: Service[]; max?: number }) {
  const ordered = services.toSorted((a, b) => statusOrder[a.status] - statusOrder[b.status]);
  const shown = ordered.length > max ? ordered.slice(0, max - 1) : ordered;
  const rest = ordered.slice(shown.length);
  return (
    // AvatarGroup rings each avatar in --background; the stack sits on cards,
    // which are a different color in dark mode.
    <AvatarGroup className="*:data-[slot=avatar]:ring-card">
      {shown.map((s) => {
        const Icon = s.tech.icon;
        return (
          <Tooltip key={s.id}>
            <TooltipTrigger
              // The avatar is the trigger itself. TooltipTrigger stamps its own
              // data-slot over the avatar's, so put it back: AvatarGroup styles
              // its children through `*:data-[slot=avatar]`.
              data-slot="avatar"
              render={
                <Avatar
                  className={cn(
                    "hover:z-10 focus-visible:z-10",
                    s.status === "stopped" && "opacity-50",
                  )}
                />
              }
              tabIndex={0}
              aria-label={`${s.name}: ${kindInfo(s.kind).label}, ${s.tech.name} on ${s.server}, ${serviceStatusLabel(s.status, s.kind)}`}
            >
              <AvatarFallback style={brandStyle(s.tech)} className="text-(--brand)">
                <Icon size={14} />
              </AvatarFallback>
              {(s.status === "failed" || s.status === "deploying") && (
                <AvatarBadge className={cn("ring-card", dot[s.status])} />
              )}
            </TooltipTrigger>
            <TooltipContent>
              <span className="font-medium">{s.name}</span> · {s.role} · {s.tech.name} · {s.server}
              {s.status !== "running" && <> · {serviceStatusLabel(s.status, s.kind)}</>}
            </TooltipContent>
          </Tooltip>
        );
      })}
      {rest.length > 0 && (
        <Tooltip>
          <TooltipTrigger
            data-slot="avatar-group-count"
            render={<AvatarGroupCount className="text-xs font-medium ring-card" />}
            tabIndex={0}
          >
            +{rest.length}
          </TooltipTrigger>
          <TooltipContent>
            <RestSummary services={rest} />
          </TooltipContent>
        </Tooltip>
      )}
    </AvatarGroup>
  );
}

/** "+N more" grouped Public / Internal / Background / Databases, with problem counts. */
function RestSummary({ services }: { services: Service[] }) {
  return (
    <div className="min-w-36">
      <div className="mb-1 font-medium">+{services.length} more</div>
      <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-0.5">
        {serviceGroups.map(({ value, label }) => {
          const group = services.filter((s) => kindInfo(s.kind).group === value);
          if (group.length === 0) return null;
          const failed = group.filter((s) => s.status === "failed").length;
          const deploying = group.filter((s) => s.status === "deploying").length;
          return (
            <React.Fragment key={value}>
              <dt className="opacity-70">{label}</dt>
              <dd className="text-right tabular-nums">
                {group.length}
                {failed > 0 && (
                  <span className="text-red-400 dark:text-red-700"> · {failed} failing</span>
                )}
                {deploying > 0 && (
                  <span className="text-amber-400 dark:text-amber-700">
                    {" "}
                    · {deploying} deploying
                  </span>
                )}
              </dd>
            </React.Fragment>
          );
        })}
      </dl>
    </div>
  );
}

/** Primary domain as a link, other domains behind "+N". */
export function DomainLine({ domains, className }: { domains: string[]; className?: string }) {
  if (domains.length === 0)
    return <p className={cn("text-xs text-muted-foreground", className)}>No public domain</p>;
  const [primary, ...others] = domains;
  return (
    <div className={cn("flex min-w-0 items-center gap-1.5 text-xs", className)}>
      <a
        href={`https://${primary}`}
        target="_blank"
        rel="noreferrer"
        className="truncate text-muted-foreground hover:text-foreground hover:underline"
      >
        {primary}
      </a>
      {others.length > 0 && (
        <Tooltip>
          <TooltipTrigger
            render={<Badge variant="secondary" className="h-4 shrink-0 px-1.5 text-[10px]" />}
          >
            +{others.length}
          </TooltipTrigger>
          <TooltipContent>
            <ul>
              {others.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          </TooltipContent>
        </Tooltip>
      )}
    </div>
  );
}

export function ProjectActions({ project }: { project: Project }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${project.name}`}>
            <MoreHorizontal />
          </Button>
        }
      />
      <DropdownMenuContent align="end" className="min-w-44">
        {project.domains[0] && (
          <DropdownMenuItem
            render={<a href={`https://${project.domains[0]}`} target="_blank" rel="noreferrer" />}
          >
            <ExternalLink />
            Visit
          </DropdownMenuItem>
        )}
        <DropdownMenuItem onClick={() => navigator.clipboard?.writeText(project.id)}>
          <Copy />
          Copy project ID
        </DropdownMenuItem>
        <DropdownMenuItem>
          <RotateCw />
          Redeploy
        </DropdownMenuItem>
        <DropdownMenuItem>
          <Settings />
          Settings
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive">
          <Trash2 />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
