// Sidebar body that changes with context: team items on team pages, project items
// (with a way back and a project switcher) once you're inside a project. Service
// pages keep the project sidebar; their sections live in the page's own links.
import { Link, useMatchRoute, useNavigate, useParams } from "@tanstack/react-router";
import { ArrowLeft, ChevronsUpDown, LayoutDashboard } from "lucide-react";
import { AnimatePresence, LazyMotion, useReducedMotion, type Variants } from "motion/react";
import * as m from "motion/react-m";

import { projectNav, type ProjectNavItem } from "@/components/project/nav";
import { StatusDot } from "@/components/project/parts";
import { ContextSwitcher } from "@/components/ui/context-switcher";
import {
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { getProject, projects, projectStatus, type Project } from "@/data/projects";

// Loaded after first paint; nothing animates on load anyway (initial={false}).
const loadFeatures = () => import("@/lib/motion-features").then((mod) => mod.default);

// Going into a project slides the project items in from the right; "All projects"
// slides back the other way, like moving one level deeper and back out.
// `custom` is the direction: 1 = deeper, -1 = back out.
const slide: Variants = {
  enter: (dir: number) => ({ x: `${dir * 100}%`, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir: number) => ({ x: `${dir * -100}%`, opacity: 0 }),
};

// With "reduce motion" on, just cross-fade.
const fade: Variants = {
  enter: { opacity: 0 },
  center: { opacity: 1 },
  exit: { opacity: 0 },
};

export function SidebarNav() {
  const { team = "", project: projectId } = useParams({ strict: false });
  const project = projectId ? getProject(projectId) : undefined;
  const reduceMotion = useReducedMotion();
  const dir = project ? 1 : -1;

  return (
    <SidebarContent className="relative overflow-x-hidden">
      {/* Keyed by level, not by project, so switching projects doesn't animate. */}
      {/* LazyMotion + m.div keeps the animation code out of the main bundle. */}
      <LazyMotion features={loadFeatures} strict>
        <AnimatePresence mode="popLayout" initial={false} custom={dir}>
          <m.div
            key={project ? "project" : "team"}
            custom={dir}
            variants={reduceMotion ? fade : slide}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ type: "tween", ease: [0.32, 0.72, 0, 1], duration: 0.25 }}
            className="flex w-full flex-col"
          >
            {project ? <ProjectNav team={team} project={project} /> : <TeamNav team={team} />}
          </m.div>
        </AnimatePresence>
      </LazyMotion>
    </SidebarContent>
  );
}

function TeamNav({ team }: { team: string }) {
  const matchRoute = useMatchRoute();
  return (
    <SidebarGroup>
      <SidebarGroupContent>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              isActive={Boolean(matchRoute({ to: "/$team", params: { team } }))}
              render={<Link to="/$team" params={{ team }} />}
            >
              <LayoutDashboard />
              Projects
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}

function ProjectNav({ team, project }: { team: string; project: Project }) {
  const matchRoute = useMatchRoute();
  const navigate = useNavigate();
  const groups = projectNav(team, project.id);
  const items = groups.flatMap((g) => g.items);
  const isActive = (i: ProjectNavItem) => Boolean(matchRoute({ ...i.link, fuzzy: !i.exact }));

  // Switching project keeps you in the same section (Logs → other project's Logs).
  const switchTo = (id: string) => {
    const current = items.find(isActive) ?? items[0];
    navigate({ to: current.link.to, params: { team, project: id } });
  };

  return (
    <>
      <SidebarGroup aria-label="Project" className="pb-0">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              className="text-muted-foreground"
              render={<Link to="/$team" params={{ team }} />}
            >
              <ArrowLeft />
              All projects
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <ContextSwitcher
              items={projects.map((p) => ({
                id: p.id,
                name: p.name,
                icon: <StatusDot status={projectStatus(p)} />,
                keywords: p.domains,
              }))}
              selectedId={project.id}
              onSelect={switchTo}
              searchPlaceholder="Switch project…"
              trigger={
                <SidebarMenuButton size="lg" className="mt-1 border bg-sidebar-accent/40">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary font-heading text-sm font-semibold text-primary-foreground uppercase">
                    {project.name[0]}
                  </span>
                  <span className="grid min-w-0 flex-1 text-left leading-tight">
                    <span className="truncate font-medium">{project.name}</span>
                    <span className="flex items-center gap-1.5 truncate text-xs text-muted-foreground">
                      <StatusDot status={projectStatus(project)} />
                      {project.domains[0] ?? "No public domain"}
                    </span>
                  </span>
                  <ChevronsUpDown className="ml-auto size-4 text-muted-foreground" />
                </SidebarMenuButton>
              }
            />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarGroup>

      {groups.map((g, gi) => (
        <SidebarGroup key={g.label ?? gi}>
          {g.label && <SidebarGroupLabel>{g.label}</SidebarGroupLabel>}
          <SidebarGroupContent>
            <SidebarMenu>
              {g.items.map((i) => (
                <SidebarMenuItem key={i.label}>
                  <SidebarMenuButton isActive={isActive(i)} render={<Link {...i.link} />}>
                    <i.icon />
                    {i.label}
                  </SidebarMenuButton>
                  {i.countServices && (
                    <SidebarMenuBadge>{project.services.length}</SidebarMenuBadge>
                  )}
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      ))}
    </>
  );
}
