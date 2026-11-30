import { createFileRoute, getRouteApi } from "@tanstack/react-router";
import { Rocket } from "lucide-react";

import { ReleaseList } from "@/components/project/releases";
import { RollbackDialog } from "@/components/project/rollback-dialog";
import { useReleases } from "@/components/project/use-releases";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

export const Route = createFileRoute("/$team/$project/services/$service/deployments")({
  component: ServiceDeployments,
});

const parent = getRouteApi("/$team/$project/services/$service");

// Same history as the project's Deployments page, narrowed to releases that
// changed this service. Rolling back here only touches this service.
function ServiceDeployments() {
  const { project, service } = parent.useLoaderData();
  const { team } = parent.useParams();
  const state = useReleases(project);
  const mine = state.releases.filter((r) => r.services.some((s) => s.service.id === service.id));

  if (mine.length === 0) {
    return (
      <Empty className="border border-dashed">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Rocket />
          </EmptyMedia>
          <EmptyTitle>No deploys yet</EmptyTitle>
          <EmptyDescription>{service.name} hasn't changed in any recent release.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  return (
    <>
      <ReleaseList
        team={team}
        project={project}
        releases={mine}
        forService
        actions={{
          onRollback: state.setRollbackTarget,
          onApprove: state.approve,
          onReject: state.reject,
        }}
      />
      <RollbackDialog
        releases={state.releases}
        target={state.rollbackTarget}
        only={service.id}
        onOpenChange={(open) => !open && state.setRollbackTarget(undefined)}
        onConfirm={state.rollback}
      />
    </>
  );
}
