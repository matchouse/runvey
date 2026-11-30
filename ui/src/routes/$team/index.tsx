import { createFileRoute } from "@tanstack/react-router";
import { FolderPlus, SearchX } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

import { ProjectGrid } from "./-components/project-grid";
import { ProjectTable } from "./-components/project-table";
import { projects } from "@/data/projects";
import { ProjectsPagination } from "./-components/projects-pagination";
import {
  queryProjects,
  validateProjectsSearch,
  type ProjectsSearch,
} from "./-components/projects-search";
import { ProjectsToolbar } from "./-components/projects-toolbar";

export const Route = createFileRoute("/$team/")({
  validateSearch: validateProjectsSearch,
  component: RouteComponent,
});

function RouteComponent() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const { items, total, page, pageCount, pageSize, sort, dir, view } = queryProjects(
    projects,
    search,
  );

  // Any change other than paging sends you back to page 1. Results are re-validated
  // so defaults drop out of the URL.
  const update = (patch: Partial<ProjectsSearch>, opts?: { replace?: boolean }) =>
    navigate({
      search: (prev) =>
        validateProjectsSearch({ ...prev, page: undefined, ...patch } as Record<string, unknown>),
      replace: opts?.replace ?? true,
    });

  const resetFilters = () => update({ q: undefined, status: undefined, server: undefined });

  return (
    <div className="mx-auto max-w-6xl space-y-4">
      <ProjectsToolbar
        all={projects}
        search={search}
        sort={sort}
        dir={dir}
        view={view}
        onChange={(patch) => update(patch)}
      />

      {projects.length === 0 ? (
        <Empty className="border border-dashed">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <FolderPlus />
            </EmptyMedia>
            <EmptyTitle>No projects yet</EmptyTitle>
            <EmptyDescription>
              Deploy a repository or a catalog app to get started.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button>New project</Button>
          </EmptyContent>
        </Empty>
      ) : total === 0 ? (
        <Empty className="border border-dashed">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <SearchX />
            </EmptyMedia>
            <EmptyTitle>No matching projects</EmptyTitle>
            <EmptyDescription>
              {search.q ? (
                <>Nothing matches “{search.q}” with the current filters.</>
              ) : (
                "No projects match the current filters."
              )}
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="outline" onClick={resetFilters}>
              Clear filters
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <>
          {view === "grid" ? (
            <ProjectGrid projects={items} />
          ) : (
            <ProjectTable
              projects={items}
              sort={sort}
              dir={dir}
              onSort={(s, d) => update({ sort: s, dir: d })}
            />
          )}
          <ProjectsPagination
            page={page}
            pageCount={pageCount}
            pageSize={pageSize}
            total={total}
            onPage={(p) => update({ page: p }, { replace: false })}
          />
        </>
      )}
    </div>
  );
}
