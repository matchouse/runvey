import { createFileRoute, notFound, Outlet } from "@tanstack/react-router";

import { ProjectNotFound } from "@/components/not-found";
import { getProject } from "@/data/projects";

export const Route = createFileRoute("/$team/$project")({
  loader: ({ params }) => {
    const project = getProject(params.project);
    if (!project) throw notFound();
    return { project };
  },
  notFoundComponent: ProjectNotFound,
  component: () => (
    <div className="mx-auto max-w-6xl">
      <Outlet />
    </div>
  ),
});
