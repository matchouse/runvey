import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";

import { RelativeTime } from "@/components/relative-time";
import { ServiceStatusBadge, TechIcon } from "@/components/project/parts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  kindInfo,
  serviceGroups,
  serviceKinds,
  type Project,
  type ServiceStatus,
} from "@/data/projects";
import { serviceSummary } from "@/components/project/summary";

// Problems float to the top so a capped group never hides a failing service.
const statusOrder: Record<ServiceStatus, number> = {
  failed: 0,
  deploying: 1,
  running: 2,
  stopped: 3,
};

/** Rows shown per group before "Show all" links to the filtered Services page. */
const MAX_ROWS = 5;

/** Services grouped Public → Internal → Background → Databases, each row linking to the service. */
export function ServicesByGroup({ team, project }: { team: string; project: Project }) {
  const groups = serviceGroups
    .map((g) => ({
      ...g,
      kinds: serviceKinds.filter((k) => k.group === g.value).map((k) => k.value),
      services: project.services
        .filter((s) => kindInfo(s.kind).group === g.value)
        .toSorted((a, b) => statusOrder[a.status] - statusOrder[b.status]),
    }))
    .filter((g) => g.services.length > 0);

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {groups.map((g) => (
        <Card key={g.value} size="sm" className="gap-1">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm">
              {g.label}
              <span className="font-normal text-muted-foreground tabular-nums">
                {g.services.length}
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="px-1.5">
            <ul>
              {g.services.slice(0, MAX_ROWS).map((s) => (
                <li key={s.id}>
                  <Link
                    to="/$team/$project/services/$service"
                    params={{ team, project: project.id, service: s.name }}
                    className="group flex items-center gap-3 rounded-md px-1.5 py-1.5 hover:bg-muted/60 focus-visible:bg-muted/60 focus-visible:outline-none"
                  >
                    <TechIcon tech={s.tech} className="ring-0" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{s.name}</p>
                      <p className="truncate text-xs text-muted-foreground">{serviceSummary(s)}</p>
                    </div>
                    <ServiceStatusBadge status={s.status} kind={s.kind} />
                    <RelativeTime
                      iso={s.deployedAt}
                      className="hidden w-16 text-right text-xs text-muted-foreground sm:block"
                    />
                    <ChevronRight className="size-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                  </Link>
                </li>
              ))}
            </ul>
            {g.services.length > MAX_ROWS && (
              <Link
                to="/$team/$project/services"
                params={{ team, project: project.id }}
                search={{ kind: g.kinds }}
                className="mt-1 flex items-center gap-1 px-1.5 py-1 text-xs text-muted-foreground hover:text-foreground"
              >
                Show all {g.services.length} {g.label.toLowerCase()}
                <ChevronRight className="size-3" />
              </Link>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
