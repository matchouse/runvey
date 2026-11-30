import { Link, useParams } from "@tanstack/react-router";
import { Server } from "lucide-react";

import {
  Card,
  CardAction,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

import { RelativeTime } from "@/components/relative-time";
import { DomainLine, HealthBadge, ProjectActions, ServiceStack } from "@/components/project/parts";
import { projectServers, type Project } from "@/data/projects";
import { UsageSummary } from "@/components/project/usage";

export function ProjectGrid({ projects }: { projects: Project[] }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {projects.map((p) => (
        <ProjectCard key={p.id} project={p} />
      ))}
    </div>
  );
}

function ProjectCard({ project: p }: { project: Project }) {
  const { team } = useParams({ from: "/$team/" });
  const servers = projectServers(p);
  const count = p.services.length;

  return (
    // The title link stretches over the whole card; anything interactive inside
    // sits above it with `relative z-10`.
    <Card size="sm" className="relative transition-colors hover:ring-foreground/20">
      <CardHeader>
        <div className="min-w-0">
          <CardTitle className="truncate">
            <Link
              to="/$team/$project"
              params={{ team, project: p.id }}
              className="after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-ring/50"
            >
              {p.name}
            </Link>
          </CardTitle>
          <DomainLine domains={p.domains} className="relative z-10 mt-0.5 w-fit max-w-full" />
        </div>
        <CardAction className="relative z-10">
          <ProjectActions project={p} />
        </CardAction>
      </CardHeader>

      <CardContent className="space-y-4">
        <UsageSummary usage={p.usage} />
        <div className="flex items-center justify-between gap-3">
          <div className="relative z-10">
            <ServiceStack services={p.services} />
          </div>
          <div className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
            <span>
              {count} {count === 1 ? "service" : "services"}
            </span>
            <span aria-hidden>·</span>
            <Tooltip>
              <TooltipTrigger
                render={<span className="relative z-10 flex items-center gap-1" />}
                tabIndex={0}
              >
                <Server className="size-3" />
                {servers.length === 1 ? servers[0] : `${servers.length} servers`}
              </TooltipTrigger>
              <TooltipContent>{servers.join(", ")}</TooltipContent>
            </Tooltip>
          </div>
        </div>
      </CardContent>

      <CardFooter className="gap-3 text-xs text-muted-foreground">
        <HealthBadge project={p} />
        <RelativeTime iso={p.updatedAt} className="relative z-10 ml-auto" />
      </CardFooter>
    </Card>
  );
}
