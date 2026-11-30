// Header breadcrumb: Projects / project ▾ / service ▾. Each name links up a level;
// each chevron opens a switcher for that level's siblings. On phones only the last
// two levels are shown.
import { Link, useMatchRoute, useNavigate, useParams } from "@tanstack/react-router";
import type * as React from "react";
import { ChevronsUpDown } from "lucide-react";
import { cn } from "cn";

import { serviceNav } from "@/components/project/nav";
import { StatusDot, TechIcon } from "@/components/project/parts";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { ContextSwitcher, type ContextSwitcherItem } from "@/components/ui/context-switcher";
import { getProject, getService, projects, projectStatus } from "@/data/projects";

export function AppBreadcrumbs() {
  const { team = "", project: projectId, service: serviceName } = useParams({ strict: false });
  const navigate = useNavigate();
  const matchRoute = useMatchRoute();
  const project = projectId ? getProject(projectId) : undefined;
  const service = project && serviceName ? getService(project, serviceName) : undefined;

  // Switching service keeps the current section (api/logs → chat/logs).
  const switchService = (name: string) => {
    if (!project || !service) return;
    const target = getService(project, name);
    if (!target) return;
    const current = serviceNav(team, project.id, service.name, service.kind).find((i) =>
      matchRoute({ ...i.link, fuzzy: !i.exact }),
    );
    // Same section if the other service has it (api/logs → chat/logs), else its overview.
    const next = serviceNav(team, project.id, name, target.kind);
    const same = next.find((i) => i.label === current?.label) ?? next[0];
    navigate({ to: same.link.to, params: { team, project: project.id, service: name } });
  };

  return (
    <Breadcrumb>
      <BreadcrumbList className="flex-nowrap">
        <BreadcrumbItem className={cn(service && "hidden sm:inline-flex")}>
          {project ? (
            <BreadcrumbLink render={<Link to="/$team" params={{ team }} />}>
              Projects
            </BreadcrumbLink>
          ) : (
            <BreadcrumbPage>Projects</BreadcrumbPage>
          )}
        </BreadcrumbItem>

        {project && (
          <>
            <BreadcrumbSeparator className={cn(service && "hidden sm:block")} />
            <SwitcherCrumb
              label={project.name}
              link={
                <Link
                  to="/$team/$project"
                  params={{ team, project: project.id }}
                  className="truncate"
                />
              }
              current={!service}
              items={projects.map((p) => ({
                id: p.id,
                name: p.name,
                icon: <StatusDot status={projectStatus(p)} />,
                keywords: p.domains,
              }))}
              selectedId={project.id}
              onSelect={(id) => navigate({ to: "/$team/$project", params: { team, project: id } })}
              placeholder="Switch project…"
            />
          </>
        )}

        {project && service && (
          <>
            <BreadcrumbSeparator />
            <SwitcherCrumb
              label={service.name}
              link={
                <Link
                  to="/$team/$project/services/$service"
                  params={{ team, project: project.id, service: service.name }}
                  className="truncate"
                />
              }
              current
              items={project.services.map((s) => ({
                id: s.name,
                name: s.name,
                icon: <TechIcon tech={s.tech} className="size-5 ring-0 [&_svg]:size-3" />,
                keywords: [s.tech.name, s.server],
              }))}
              selectedId={service.name}
              onSelect={switchService}
              placeholder="Switch service…"
            />
          </>
        )}
      </BreadcrumbList>
    </Breadcrumb>
  );
}

function SwitcherCrumb({
  label,
  link,
  current,
  items,
  selectedId,
  onSelect,
  placeholder,
}: {
  label: string;
  link: React.ReactElement;
  current: boolean;
  items: ContextSwitcherItem[];
  selectedId: string;
  onSelect: (id: string) => void;
  placeholder: string;
}) {
  return (
    <BreadcrumbItem className="min-w-0 gap-0.5">
      {current ? (
        <BreadcrumbPage className="truncate">{label}</BreadcrumbPage>
      ) : (
        <BreadcrumbLink render={link} className="min-w-0">
          {label}
        </BreadcrumbLink>
      )}
      <ContextSwitcher
        items={items}
        selectedId={selectedId}
        onSelect={onSelect}
        searchPlaceholder={placeholder}
        className="w-64"
        trigger={
          <Button variant="ghost" size="icon-xs" aria-label={placeholder}>
            <ChevronsUpDown />
          </Button>
        }
      />
    </BreadcrumbItem>
  );
}
