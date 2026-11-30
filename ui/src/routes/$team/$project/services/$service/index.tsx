import { createFileRoute, getRouteApi } from "@tanstack/react-router";
import { Check, Copy } from "lucide-react";
import * as React from "react";

import { RelativeTime } from "@/components/relative-time";
import { ServiceStatusBadge } from "@/components/project/parts";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { hasPrivateAddress, internalAddress, kindInfo } from "@/data/projects";
import { describeCron } from "@/lib/cron";

export const Route = createFileRoute("/$team/$project/services/$service/")({
  component: ServiceOverview,
});

const parent = getRouteApi("/$team/$project/services/$service");

function ServiceOverview() {
  const { project, service } = parent.useLoaderData();
  const kind = kindInfo(service.kind);
  const address = hasPrivateAddress(service.kind) ? internalAddress(project, service) : undefined;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Details</CardTitle>
      </CardHeader>
      <CardContent>
        <dl className="grid gap-x-8 gap-y-4 text-sm sm:grid-cols-2">
          <Detail label="Status">
            <ServiceStatusBadge status={service.status} kind={service.kind} />
          </Detail>
          <Detail label="Kind">
            {kind.label}
            <p className="text-xs text-muted-foreground">{kind.description}</p>
          </Detail>
          <Detail label="Role">{service.role}</Detail>
          <Detail label="Tech">{service.tech.name}</Detail>
          {service.kind === "cron" && service.schedule && (
            <Detail label="Schedule">
              {describeCron(service.schedule)}
              <code className="ml-2 rounded bg-muted px-1.5 py-0.5 font-mono text-xs">
                {service.schedule}
              </code>
            </Detail>
          )}
          <Detail label="Server">
            <span className="font-mono text-xs">{service.server}</span>
          </Detail>
          <Detail label="Last deploy">
            <RelativeTime iso={service.deployedAt} />
          </Detail>
          {address && (
            <Detail label="Private address" className="sm:col-span-2">
              <span className="flex min-w-0 items-center gap-1">
                <code className="truncate rounded bg-muted px-1.5 py-0.5 font-mono text-xs">
                  {address}
                </code>
                <CopyButton value={address} />
              </span>
            </Detail>
          )}
        </dl>
      </CardContent>
    </Card>
  );
}

function Detail({
  label,
  children,
  className,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <dt className="mb-1 text-xs text-muted-foreground">{label}</dt>
      <dd className="min-w-0">{children}</dd>
    </div>
  );
}

function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = React.useState(false);
  React.useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(t);
  }, [copied]);
  return (
    <Button
      variant="ghost"
      size="icon-xs"
      aria-label={copied ? "Copied" : "Copy address"}
      onClick={() => navigator.clipboard?.writeText(value).then(() => setCopied(true))}
    >
      {copied ? <Check /> : <Copy />}
    </Button>
  );
}
