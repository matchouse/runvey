import { Link, useParams } from "@tanstack/react-router";
import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { RelativeTime } from "@/components/relative-time";
import { DomainLine, HealthBadge, ProjectActions, ServiceStack } from "@/components/project/parts";
import { projectServers, type Project } from "@/data/projects";
import { UsageCell } from "@/components/project/usage";
import { defaultDir, type SortDir, type SortField } from "./projects-search";

export function ProjectTable({
  projects,
  sort,
  dir,
  onSort,
}: {
  projects: Project[];
  sort: SortField;
  dir: SortDir;
  onSort: (sort: SortField, dir: SortDir) => void;
}) {
  const { team } = useParams({ from: "/$team/" });
  const header = (field: SortField, label: string) => {
    const active = sort === field;
    const Icon = !active ? ChevronsUpDown : dir === "asc" ? ArrowUp : ArrowDown;
    return (
      <Button
        variant="ghost"
        size="sm"
        className="-ml-2.5 text-muted-foreground data-[active=true]:text-foreground"
        data-active={active}
        onClick={() => onSort(field, active ? (dir === "asc" ? "desc" : "asc") : defaultDir[field])}
      >
        {label}
        <Icon data-icon="inline-end" className={active ? "" : "opacity-50"} />
      </Button>
    );
  };

  return (
    <div className="overflow-hidden rounded-lg border">
      <Table>
        <TableHeader className="bg-muted/40">
          <TableRow>
            <TableHead aria-sort={ariaSort("name", sort, dir)}>{header("name", "Name")}</TableHead>
            <TableHead>Health</TableHead>
            <TableHead className="hidden md:table-cell">Services</TableHead>
            <TableHead className="hidden xl:table-cell">Last 24h</TableHead>
            <TableHead className="hidden lg:table-cell">Servers</TableHead>
            <TableHead className="hidden sm:table-cell" aria-sort={ariaSort("created", sort, dir)}>
              {header("created", "Created")}
            </TableHead>
            <TableHead aria-sort={ariaSort("updated", sort, dir)}>
              {header("updated", "Updated")}
            </TableHead>
            <TableHead className="w-10">
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {projects.map((p) => (
            <TableRow key={p.id} className="relative">
              <TableCell className="max-w-64">
                <Link
                  to="/$team/$project"
                  params={{ team, project: p.id }}
                  className="block truncate font-medium after:absolute after:inset-0 hover:underline focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-ring/50"
                >
                  {p.name}
                </Link>
                <DomainLine domains={p.domains} className="relative z-10 w-fit max-w-full" />
              </TableCell>
              <TableCell>
                <HealthBadge project={p} />
              </TableCell>
              <TableCell className="hidden md:table-cell">
                <div className="relative z-10 w-fit">
                  <ServiceStack services={p.services} max={4} />
                </div>
              </TableCell>
              <TableCell className="hidden xl:table-cell">
                <UsageCell usage={p.usage} />
              </TableCell>
              <TableCell className="hidden font-mono text-xs text-muted-foreground lg:table-cell">
                {projectServers(p).join(", ")}
              </TableCell>
              <TableCell className="hidden text-muted-foreground sm:table-cell">
                <RelativeTime iso={p.createdAt} className="relative z-10" />
              </TableCell>
              <TableCell className="text-muted-foreground">
                <RelativeTime iso={p.updatedAt} className="relative z-10" />
              </TableCell>
              <TableCell className="relative z-10">
                <ProjectActions project={p} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function ariaSort(field: SortField, sort: SortField, dir: SortDir) {
  if (field !== sort) return undefined;
  return dir === "asc" ? "ascending" : "descending";
}
