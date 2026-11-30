import { createFileRoute, notFound, Outlet } from "@tanstack/react-router";
import { Play, RotateCw, Rocket } from "lucide-react";

import { ServiceNotFound } from "@/components/not-found";
import { ServiceStatusBadge, TechIcon } from "@/components/project/parts";
import { Button } from "@/components/ui/button";
import { roleAndKind } from "@/components/project/summary";
import { getProject, getService } from "@/data/projects";
import { describeCron } from "@/lib/cron";

import { ServiceNav } from "../../-components/service-nav";

export const Route = createFileRoute("/$team/$project/services/$service")({
  loader: ({ params }) => {
    const project = getProject(params.project);
    const service = project && getService(project, params.service);
    if (!project || !service) throw notFound();
    return { project, service };
  },
  notFoundComponent: ServiceNotFound,
  component: ServiceLayout,
});

function ServiceLayout() {
  const { project, service } = Route.useLoaderData();
  const { team } = Route.useParams();
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <TechIcon tech={service.tech} className="size-10 rounded-xl ring-0 [&_svg]:size-5" />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="truncate font-heading text-xl font-semibold">{service.name}</h1>
              <ServiceStatusBadge status={service.status} kind={service.kind} />
            </div>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {roleAndKind(service)} · {service.tech.name} · {service.server}
              {service.kind === "cron" && service.schedule && (
                <> · {describeCron(service.schedule)}</>
              )}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {service.kind === "cron" || service.kind === "job" ? (
            <Button variant="outline">
              <Play />
              Run now
            </Button>
          ) : service.kind !== "static" ? (
            <Button variant="outline">
              <RotateCw />
              Restart
            </Button>
          ) : null}
          {service.kind !== "database" && (
            <Button>
              <Rocket />
              Deploy
            </Button>
          )}
        </div>
      </div>
      <ServiceNav team={team} project={project.id} service={service.name} kind={service.kind} />
      <Outlet />
    </div>
  );
}
