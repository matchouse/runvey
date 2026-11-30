import { createFileRoute, getRouteApi, Link } from "@tanstack/react-router";
import {
  Braces,
  MoreHorizontal,
  Plus,
  RotateCw,
  ScrollText,
  Search,
  SearchX,
  Settings,
  X,
} from "lucide-react";

import { FacetedFilter } from "@/components/faceted-filter";
import { PageHeader } from "@/components/page-header";
import { RelativeTime } from "@/components/relative-time";
import { ServiceStatusBadge, StatusDot, TechIcon } from "@/components/project/parts";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { describeCron } from "@/lib/cron";
import {
  kindInfo,
  servers,
  serviceKinds,
  serviceStatuses,
  type Server,
  type Service,
  type ServiceKind,
  type ServiceStatus,
} from "@/data/projects";

type ServicesSearch = {
  q?: string;
  kind?: ServiceKind[];
  role?: string[];
  status?: ServiceStatus[];
  server?: Server[];
};

function pickList<T extends string>(raw: unknown, allowed: readonly T[]): T[] | undefined {
  const list = (Array.isArray(raw) ? raw : typeof raw === "string" ? raw.split(",") : []).filter(
    (v): v is T => allowed.includes(v as T),
  );
  return list.length ? [...new Set(list)] : undefined;
}

function pickStrings(raw: unknown): string[] | undefined {
  const list = (Array.isArray(raw) ? raw : typeof raw === "string" ? raw.split(",") : [])
    .filter((v): v is string => typeof v === "string" && v.trim() !== "")
    .map((v) => v.trim());
  return list.length ? [...new Set(list)] : undefined;
}

function validateSearch(raw: Record<string, unknown>): ServicesSearch {
  const q = typeof raw.q === "string" ? raw.q.trim() : "";
  return {
    q: q || undefined,
    kind: pickList(
      raw.kind,
      serviceKinds.map((k) => k.value),
    ),
    status: pickList(
      raw.status,
      serviceStatuses.map((s) => s.value),
    ),
    server: pickList(raw.server, servers),
    // Roles are free-form labels, so any non-empty string is allowed.
    role: pickStrings(raw.role),
  };
}

export const Route = createFileRoute("/$team/$project/services/")({
  validateSearch,
  component: ServicesPage,
});

const parent = getRouteApi("/$team/$project");

function ServicesPage() {
  const { project } = parent.useLoaderData();
  const { team } = parent.useParams();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();

  const update = (patch: Partial<ServicesSearch>) =>
    navigate({
      search: (prev) => validateSearch({ ...prev, ...patch } as Record<string, unknown>),
      replace: true,
    });

  const q = search.q?.toLowerCase();
  const rows = project.services.filter(
    (s) =>
      (!q ||
        s.name.toLowerCase().includes(q) ||
        s.role.toLowerCase().includes(q) ||
        s.tech.name.toLowerCase().includes(q)) &&
      (!search.kind || search.kind.includes(s.kind)) &&
      (!search.role || search.role.includes(s.role)) &&
      (!search.status || search.status.includes(s.status)) &&
      (!search.server || search.server.includes(s.server)),
  );
  const filtered = Boolean(
    search.q || search.kind || search.role || search.status || search.server,
  );
  const clear = {
    q: undefined,
    kind: undefined,
    role: undefined,
    status: undefined,
    server: undefined,
  };
  const all = project.services;
  const usedServers = servers.filter((sv) => all.some((s) => s.server === sv));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Services"
        description={`${all.length} ${all.length === 1 ? "service" : "services"} in ${project.name}`}
        actions={
          <Button>
            <Plus />
            Add service
          </Button>
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        <InputGroup className="w-full sm:w-64">
          <InputGroupAddon>
            <Search />
          </InputGroupAddon>
          <InputGroupInput
            type="search"
            placeholder="Search services…"
            aria-label="Search services"
            defaultValue={search.q ?? ""}
            key={search.q ?? ""}
            onChange={(e) => update({ q: e.target.value || undefined })}
          />
        </InputGroup>
        <FacetedFilter<ServiceKind>
          title="Kind"
          selected={search.kind ?? []}
          onChange={(v) => update({ kind: v.length ? v : undefined })}
          options={serviceKinds
            .map((k) => ({
              value: k.value,
              label: k.label,
              count: all.filter((s) => s.kind === k.value).length,
            }))
            .filter((o) => o.count > 0)}
        />
        <FacetedFilter<string>
          title="Role"
          selected={search.role ?? []}
          onChange={(v) => update({ role: v.length ? v : undefined })}
          options={[...new Set(all.map((s) => s.role))].sort().map((role) => ({
            value: role,
            label: role,
            count: all.filter((s) => s.role === role).length,
          }))}
        />
        <FacetedFilter<ServiceStatus>
          title="Status"
          selected={search.status ?? []}
          onChange={(v) => update({ status: v.length ? v : undefined })}
          options={serviceStatuses.map((s) => ({
            ...s,
            icon: <StatusDot status={s.value} />,
            count: all.filter((x) => x.status === s.value).length,
          }))}
        />
        {usedServers.length > 1 && (
          <FacetedFilter<Server>
            title="Server"
            selected={search.server ?? []}
            onChange={(v) => update({ server: v.length ? v : undefined })}
            options={usedServers.map((sv) => ({
              value: sv,
              label: sv,
              count: all.filter((s) => s.server === sv).length,
            }))}
          />
        )}
        {filtered && (
          <Button variant="ghost" onClick={() => update(clear)}>
            Reset
            <X data-icon="inline-end" />
          </Button>
        )}
      </div>

      {rows.length === 0 ? (
        <Empty className="border border-dashed">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <SearchX />
            </EmptyMedia>
            <EmptyTitle>No matching services</EmptyTitle>
            <EmptyDescription>No services match the current search and filters.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="outline" onClick={() => update(clear)}>
              Clear filters
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <div className="overflow-hidden rounded-lg border">
          <Table>
            <TableHeader className="bg-muted/40">
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead className="hidden sm:table-cell">Kind</TableHead>
                <TableHead className="hidden lg:table-cell">Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="hidden md:table-cell">Server</TableHead>
                <TableHead className="hidden md:table-cell">Last deploy</TableHead>
                <TableHead className="w-10">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((s) => (
                <ServiceRow key={s.id} team={team} project={project.id} service={s} />
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}

function ServiceRow({
  team,
  project,
  service: s,
}: {
  team: string;
  project: string;
  service: Service;
}) {
  const params = { team, project, service: s.name };
  const kind = kindInfo(s.kind);
  return (
    // The name link stretches over the whole row; the actions menu sits above it.
    <TableRow className="relative">
      <TableCell>
        <div className="flex items-center gap-3">
          <TechIcon tech={s.tech} className="ring-0" />
          <Link
            to="/$team/$project/services/$service"
            params={params}
            className="font-medium after:absolute after:inset-0 hover:underline focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-ring/50"
          >
            {s.name}
          </Link>
        </div>
      </TableCell>
      <TableCell className="hidden text-muted-foreground sm:table-cell">
        <Tooltip>
          <TooltipTrigger render={<span className="relative z-10" />}>{kind.label}</TooltipTrigger>
          <TooltipContent>{kind.description}</TooltipContent>
        </Tooltip>
        {s.kind === "cron" && s.schedule && (
          <div className="text-xs">{describeCron(s.schedule)}</div>
        )}
      </TableCell>
      <TableCell className="hidden text-muted-foreground lg:table-cell">
        {s.role} · {s.tech.name}
      </TableCell>
      <TableCell>
        <ServiceStatusBadge status={s.status} kind={s.kind} />
      </TableCell>
      <TableCell className="hidden font-mono text-xs text-muted-foreground md:table-cell">
        {s.server}
      </TableCell>
      <TableCell className="hidden text-muted-foreground md:table-cell">
        <RelativeTime iso={s.deployedAt} className="relative z-10" />
      </TableCell>
      <TableCell className="relative z-10">
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${s.name}`}>
                <MoreHorizontal />
              </Button>
            }
          />
          <DropdownMenuContent align="end" className="min-w-44">
            <DropdownMenuItem
              render={<Link to="/$team/$project/services/$service/logs" params={params} />}
            >
              <ScrollText />
              Logs
            </DropdownMenuItem>
            <DropdownMenuItem
              render={<Link to="/$team/$project/services/$service/variables" params={params} />}
            >
              <Braces />
              Variables
            </DropdownMenuItem>
            <DropdownMenuItem>
              <RotateCw />
              Restart
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              render={<Link to="/$team/$project/services/$service/settings" params={params} />}
            >
              <Settings />
              Settings
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </TableCell>
    </TableRow>
  );
}
