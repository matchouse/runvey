// Project Overview. Answers three questions, in this order:
// 1. Is it OK?          → the status line under the name
// 2. What needs me?     → "Needs attention", each item with its fix
// 3. What's going on?   → traffic, recent activity, servers, backups, services
import { createFileRoute, getRouteApi, Link } from "@tanstack/react-router";
import { ExternalLink } from "lucide-react";

import { PageHeader } from "@/components/page-header";
import { DeployMenu } from "@/components/project/deploy-menu";
import { RelativeTime } from "@/components/relative-time";
import { Spinner, StatusDot } from "@/components/project/parts";
import { Button } from "@/components/ui/button";
import {
  lastDeploy,
  projectActivity,
  projectApprovals,
  projectBackups,
  projectProblems,
  projectServerLoad,
  type Approval,
  type Problem,
} from "@/data/overview";
import { projectStatus, type Project } from "@/data/projects";

import { NeedsAttention } from "./-components/needs-attention";
import { ActivityCard, BackupsCard, ServersCard, TrafficCard } from "./-components/overview-cards";
import { ServicesByGroup } from "./-components/overview-sections";

export const Route = createFileRoute("/$team/$project/")({
  component: ProjectOverview,
});

const parent = getRouteApi("/$team/$project");

function ProjectOverview() {
  const { project } = parent.useLoaderData();
  const { team } = parent.useParams();
  const params = { team, project: project.id };
  const primary = project.domains[0];
  const problems = projectProblems(project);
  const approvals = projectApprovals(project);

  return (
    <div className="space-y-6">
      <PageHeader
        title={project.name}
        description={<StatusLine project={project} problems={problems} approvals={approvals} />}
        actions={
          <>
            {primary && (
              <Button
                variant="outline"
                render={<a href={`https://${primary}`} target="_blank" rel="noreferrer" />}
                nativeButton={false}
              >
                Visit
                <ExternalLink data-icon="inline-end" />
              </Button>
            )}
            <DeployMenu project={project} />
          </>
        }
      />

      <NeedsAttention team={team} project={project} problems={problems} approvals={approvals} />

      <div className="grid gap-4 lg:grid-cols-3">
        <TrafficCard project={project} params={params} />
        <ActivityCard items={projectActivity(project)} params={params} />
        <ServersCard servers={projectServerLoad(project)} params={params} />
        <BackupsCard backups={projectBackups(project)} params={params} />
      </div>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-base font-medium">
            Services{" "}
            <span className="font-normal text-muted-foreground tabular-nums">
              {project.services.length}
            </span>
          </h2>
          <Link
            to="/$team/$project/services"
            params={params}
            className="text-xs text-muted-foreground hover:text-foreground"
          >
            Search and filter
          </Link>
        </div>
        <ServicesByGroup team={team} project={project} />
      </section>
    </div>
  );
}

/** "1 problem · 7 of 8 services running · last deploy 12 min ago" */
function StatusLine({
  project,
  problems,
  approvals,
}: {
  project: Project;
  problems: Problem[];
  approvals: Approval[];
}) {
  const status = projectStatus(project);
  const total = project.services.length;
  const deploying = project.services.filter((s) => s.status === "deploying");
  const healthy = project.services.filter((s) => s.status === "running").length;
  const last = lastDeploy(project);

  const headline = {
    stopped: "Stopped. Nothing is running",
    degraded: `${problems.length} ${problems.length === 1 ? "problem" : "problems"} · ${healthy} of ${total} services healthy`,
    deploying: `Deploying ${deploying.map((s) => s.name).join(", ")}`,
    healthy: total === 1 ? "Running" : `All ${total} services healthy`,
  }[status];

  const rest = [
    approvals.length > 0 && `${approvals.length} waiting for approval`,
    last && (
      <>
        last deploy <RelativeTime iso={last.at} />
      </>
    ),
  ].filter(Boolean);

  // Inline text (not flex) so it wraps like a sentence on phones.
  return (
    <p>
      <span className="mr-2 inline-flex translate-y-[-1px] align-middle">
        {status === "deploying" ? <Spinner /> : <StatusDot status={status} />}
      </span>
      <span className={status === "degraded" ? "font-medium text-destructive" : "text-foreground"}>
        {headline}
      </span>
      {rest.map((item, i) => (
        <span key={i}> · {item}</span>
      ))}
    </p>
  );
}
