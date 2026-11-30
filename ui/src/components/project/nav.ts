// Navigation for each level, kept as data so items can be moved, regrouped or
// shifted between the sidebar and in-page links without touching the pages.
import { linkOptions } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";
import {
  Boxes,
  Braces,
  ChartLine,
  DatabaseBackup,
  LayoutGrid,
  Rocket,
  Route,
  ScrollText,
  Server,
  Settings,
} from "lucide-react";

import type { ServiceKind } from "@/data/projects";
import type { FileRoutesByTo } from "@/routeTree.gen";

type Path = keyof FileRoutesByTo;
type ServicePath = Extract<Path, `/$team/$project/services/$service${string}`>;
type ProjectPath = Exclude<Extract<Path, `/$team/$project${string}`>, ServicePath>;

export type ProjectNavItem = {
  label: string;
  icon: LucideIcon;
  exact?: boolean;
  /** Show the service count as a badge. */
  countServices?: boolean;
  link: { to: ProjectPath; params: { team: string; project: string } };
};

export type ProjectNavGroup = { label?: string; items: ProjectNavItem[] };

export type ServiceNavItem = {
  label: string;
  exact?: boolean;
  link: { to: ServicePath; params: { team: string; project: string; service: string } };
};

export function projectNav(team: string, project: string): ProjectNavGroup[] {
  const params = { team, project };
  return [
    {
      label: undefined,
      items: [
        {
          label: "Overview",
          icon: LayoutGrid,
          exact: true,
          link: linkOptions({ to: "/$team/$project", params }),
        },
        {
          label: "Services",
          icon: Boxes,
          countServices: true,
          link: linkOptions({ to: "/$team/$project/services", params }),
        },
        {
          label: "Routing",
          icon: Route,
          link: linkOptions({ to: "/$team/$project/routing", params }),
        },
        {
          label: "Deployments",
          icon: Rocket,
          link: linkOptions({ to: "/$team/$project/deployments", params }),
        },
      ],
    },
    {
      label: "Observe",
      items: [
        {
          label: "Logs",
          icon: ScrollText,
          link: linkOptions({ to: "/$team/$project/logs", params }),
        },
        {
          label: "Metrics & alerts",
          icon: ChartLine,
          link: linkOptions({ to: "/$team/$project/metrics", params }),
        },
      ],
    },
    {
      label: "Data",
      items: [
        {
          label: "Backups",
          icon: DatabaseBackup,
          link: linkOptions({ to: "/$team/$project/backups", params }),
        },
      ],
    },
    {
      label: "Configure",
      items: [
        {
          label: "Variables",
          icon: Braces,
          link: linkOptions({ to: "/$team/$project/variables", params }),
        },
        {
          label: "Servers",
          icon: Server,
          link: linkOptions({ to: "/$team/$project/servers", params }),
        },
        {
          label: "Settings",
          icon: Settings,
          link: linkOptions({ to: "/$team/$project/settings", params }),
        },
      ],
    },
  ];
}

// Which sections a service page has depends on how the service runs: a cron job
// has Runs instead of Networking, a database has Backups, a static site has no
// runtime logs, and so on.
const serviceTabs = {
  overview: { label: "Overview", to: "/$team/$project/services/$service", exact: true },
  runs: { label: "Runs", to: "/$team/$project/services/$service/runs" },
  backups: { label: "Backups", to: "/$team/$project/services/$service/backups" },
  deployments: { label: "Deployments", to: "/$team/$project/services/$service/deployments" },
  logs: { label: "Logs", to: "/$team/$project/services/$service/logs" },
  metrics: { label: "Metrics", to: "/$team/$project/services/$service/metrics" },
  variables: { label: "Variables", to: "/$team/$project/services/$service/variables" },
  networking: { label: "Networking", to: "/$team/$project/services/$service/networking" },
  settings: { label: "Settings", to: "/$team/$project/services/$service/settings" },
} satisfies Record<string, { label: string; to: ServicePath; exact?: boolean }>;

type ServiceTab = keyof typeof serviceTabs;

const tabsByKind: Record<ServiceKind, ServiceTab[]> = {
  web: ["overview", "deployments", "logs", "metrics", "variables", "networking", "settings"],
  private: ["overview", "deployments", "logs", "metrics", "variables", "networking", "settings"],
  static: ["overview", "deployments", "metrics", "variables", "networking", "settings"],
  worker: ["overview", "deployments", "logs", "metrics", "variables", "settings"],
  cron: ["overview", "runs", "deployments", "logs", "variables", "settings"],
  job: ["overview", "runs", "logs", "variables", "settings"],
  database: ["overview", "backups", "logs", "metrics", "variables", "networking", "settings"],
};

export function serviceNav(
  team: string,
  project: string,
  service: string,
  kind: ServiceKind,
): ServiceNavItem[] {
  const params = { team, project, service };
  return tabsByKind[kind].map((id) => {
    const tab: { label: string; to: ServicePath; exact?: boolean } = serviceTabs[id];
    return { label: tab.label, exact: tab.exact, link: { to: tab.to, params } };
  });
}
