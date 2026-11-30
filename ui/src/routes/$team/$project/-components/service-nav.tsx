import { Link, useMatchRoute } from "@tanstack/react-router";
import { ChevronDown } from "lucide-react";

import { NavTab, NavTabs } from "@/components/nav-tabs";
import { serviceNav } from "@/components/project/nav";
import type { ServiceKind } from "@/data/projects";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

/**
 * Section links for a service. These change the URL, so they're a <nav> of links
 * (with aria-current), not an ARIA tablist. On phones they collapse to a dropdown.
 */
export function ServiceNav({
  team,
  project,
  service,
  kind,
}: {
  team: string;
  project: string;
  service: string;
  kind: ServiceKind;
}) {
  const items = serviceNav(team, project, service, kind);
  const matchRoute = useMatchRoute();
  const active = items.find((i) => matchRoute({ ...i.link, fuzzy: !i.exact })) ?? items[0];

  return (
    <>
      <NavTabs aria-label="Service" className="hidden border-b sm:block">
        {items.map((i) => (
          <NavTab key={i.label} {...i.link} activeOptions={{ exact: i.exact }}>
            {i.label}
          </NavTab>
        ))}
      </NavTabs>

      <div className="sm:hidden">
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button variant="outline" className="w-full justify-between">
                {active.label}
                <ChevronDown data-icon="inline-end" />
              </Button>
            }
          />
          <DropdownMenuContent align="start" className="w-(--anchor-width)">
            {items.map((i) => (
              <DropdownMenuItem key={i.label} render={<Link {...i.link} />}>
                {i.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </>
  );
}
