import { createFileRoute, getRouteApi, useNavigate } from "@tanstack/react-router";
import { SearchX, X } from "lucide-react";

import { FacetedFilter } from "@/components/faceted-filter";
import { PageHeader } from "@/components/page-header";
import { DeployMenu } from "@/components/project/deploy-menu";
import { TechIcon } from "@/components/project/parts";
import { ReleaseList } from "@/components/project/releases";
import { RollbackDialog } from "@/components/project/rollback-dialog";
import { useReleases } from "@/components/project/use-releases";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { releaseStatuses, type ReleaseStatus } from "@/data/deployments";

type DeploymentsSearch = {
  service?: string[];
  status?: ReleaseStatus[];
  /** Release number to open, for links from the Overview. */
  release?: number;
};

function list(raw: unknown): string[] {
  return Array.isArray(raw) ? raw.map(String) : typeof raw === "string" ? raw.split(",") : [];
}

function validateSearch(raw: Record<string, unknown>): DeploymentsSearch {
  const allowed = releaseStatuses.map((s) => s.value);
  const service = [...new Set(list(raw.service).filter(Boolean))];
  const status = list(raw.status).filter((s): s is ReleaseStatus =>
    allowed.includes(s as ReleaseStatus),
  );
  const release = Number(raw.release);
  return {
    service: service.length ? service : undefined,
    status: status.length ? [...new Set(status)] : undefined,
    release: Number.isInteger(release) && release > 0 ? release : undefined,
  };
}

export const Route = createFileRoute("/$team/$project/deployments")({
  validateSearch,
  component: Deployments,
});

const parent = getRouteApi("/$team/$project");

function Deployments() {
  const { project } = parent.useLoaderData();
  const { team } = parent.useParams();
  const search = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  const state = useReleases(project);
  const { releases } = state;

  const update = (patch: Partial<DeploymentsSearch>) =>
    navigate({ search: (prev) => ({ ...prev, ...patch }), replace: true });

  const shown = releases.filter(
    (r) =>
      (!search.service || r.services.some((s) => search.service!.includes(s.service.name))) &&
      (!search.status ||
        search.status.includes(r.status) ||
        (r.current && search.status.includes("live"))),
  );
  const filtered = Boolean(search.service || search.status);

  // Services that appear in the history, for the filter.
  const services = project.services.filter((s) =>
    releases.some((r) => r.services.some((x) => x.service.id === s.id)),
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Deployments"
        description="Every deploy is a release: a snapshot of all services and variables you can go back to."
        actions={
          <DeployMenu
            project={project}
            onRollback={state.previous ? () => state.setRollbackTarget(state.previous) : undefined}
          />
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        <FacetedFilter
          title="Service"
          options={services.map((s) => ({
            value: s.name,
            label: s.name,
            icon: <TechIcon tech={s.tech} className="size-4 ring-0 [&_svg]:size-2.5" />,
            count: releases.filter((r) => r.services.some((x) => x.service.id === s.id)).length,
          }))}
          selected={search.service ?? []}
          onChange={(v) => update({ service: v.length ? v : undefined })}
        />
        <FacetedFilter
          title="Status"
          options={releaseStatuses
            .map((s) => ({
              ...s,
              count: releases.filter((r) => r.status === s.value).length,
            }))
            .filter((s) => s.count > 0)}
          selected={search.status ?? []}
          onChange={(v) => update({ status: v.length ? v : undefined })}
        />
        {filtered && (
          <Button variant="ghost" onClick={() => update({ service: undefined, status: undefined })}>
            Reset
            <X data-icon="inline-end" />
          </Button>
        )}
      </div>

      {shown.length > 0 ? (
        <ReleaseList
          team={team}
          project={project}
          releases={shown}
          defaultOpen={search.release}
          actions={{
            onRollback: state.setRollbackTarget,
            onApprove: state.approve,
            onReject: state.reject,
          }}
        />
      ) : (
        <Empty className="border border-dashed">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <SearchX />
            </EmptyMedia>
            <EmptyTitle>No releases match</EmptyTitle>
            <EmptyDescription>Try another service or status.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button
              variant="outline"
              onClick={() => update({ service: undefined, status: undefined })}
            >
              Reset filters
            </Button>
          </EmptyContent>
        </Empty>
      )}

      <RollbackDialog
        releases={releases}
        target={state.rollbackTarget}
        onOpenChange={(open) => !open && state.setRollbackTarget(undefined)}
        onConfirm={state.rollback}
      />
    </div>
  );
}
