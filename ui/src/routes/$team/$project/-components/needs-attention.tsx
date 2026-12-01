// "Needs attention": everything on the project that is waiting on a person,
// each with the fix right there. Problems first, then work in progress, then
// approvals that agents are waiting on.
import * as React from "react";
import { Link } from "@tanstack/react-router";
import { Bot, Check, CircleX, Copy, RotateCcw, ScrollText, Undo2, Wrench, X } from "lucide-react";

import { RelativeTime } from "@/components/relative-time";
import { formatDateTime } from "@/lib/time";
import { Spinner } from "@/components/project/parts";
import { roleAndKind } from "@/components/project/summary";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { fixPrompt, type Approval, type Problem } from "@/data/overview";
import type { Project, Service } from "@/data/projects";

export function NeedsAttention({
  team,
  project,
  problems,
  approvals,
}: {
  team: string;
  project: Project;
  problems: Problem[];
  approvals: Approval[];
}) {
  const deploying = project.services.filter((s) => s.status === "deploying");
  const count = problems.length + deploying.length + approvals.length;
  if (count === 0) return null;

  return (
    <Card size="sm" className="gap-0">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-sm">
          Needs attention
          <span className="font-normal text-muted-foreground tabular-nums">{count}</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="px-0">
        <ul className="divide-y">
          {problems.map((p) => (
            <ProblemItem key={p.service.id} team={team} project={project} problem={p} />
          ))}
          {deploying.map((s) => (
            <DeployingItem key={s.id} team={team} project={project} service={s} />
          ))}
          {approvals.map((a) => (
            <ApprovalItem key={a.id} team={team} project={project} approval={a} />
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

function Row({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <li className="flex gap-3 px-(--card-spacing) py-3">
      <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center">{icon}</span>
      <div className="min-w-0 flex-1 space-y-1.5">{children}</div>
    </li>
  );
}

function ServiceLine({ team, project, s }: { team: string; project: Project; s: Service }) {
  return (
    <p className="truncate text-xs text-muted-foreground">
      <Link
        to="/$team/$project/services/$service"
        params={{ team, project: project.id, service: s.name }}
        className="font-medium text-foreground hover:underline"
      >
        {s.name}
      </Link>
      {" · "}
      {roleAndKind(s)}
      {" · "}
      <span className="font-mono">{s.server}</span>
    </p>
  );
}

function ProblemItem({
  team,
  project,
  problem: p,
}: {
  team: string;
  project: Project;
  problem: Problem;
}) {
  const s = p.service;
  const params = { team, project: project.id, service: s.name };
  return (
    <Row icon={<CircleX className="size-4 text-destructive" />}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <p className="font-medium">{p.title}</p>
        <span className="text-xs text-muted-foreground">
          since <RelativeTime iso={p.since} />
        </span>
      </div>
      <ServiceLine team={team} project={project} s={s} />
      <p>{p.cause}</p>
      <p className="font-mono text-xs wrap-break-word text-muted-foreground">{p.signal}</p>
      <div className="flex flex-wrap gap-2 pt-1">
        {p.fix && (
          <Button size="sm">
            <Wrench />
            {p.fix.label}
          </Button>
        )}
        {p.rollbackTo && (
          <Tooltip>
            <TooltipTrigger
              render={
                <Button size="sm" variant="outline">
                  <RotateCcw />
                  Roll back {s.name}
                </Button>
              }
            />
            <TooltipContent>
              Go back to the version deployed {formatDateTime(p.rollbackTo)}
            </TooltipContent>
          </Tooltip>
        )}
        <Button
          size="sm"
          variant="ghost"
          nativeButton={false}
          render={
            s.kind === "static" ? (
              <Link to="/$team/$project/logs" params={{ team, project: project.id }} />
            ) : (
              <Link to="/$team/$project/services/$service/logs" params={params} />
            )
          }
        >
          <ScrollText />
          Logs
        </Button>
        <CopyPromptButton text={fixPrompt(project, p)} />
      </div>
    </Row>
  );
}

function CopyPromptButton({ text }: { text: string }) {
  const [copied, setCopied] = React.useState(false);
  React.useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(t);
  }, [copied]);

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            size="sm"
            variant="ghost"
            onClick={() =>
              navigator.clipboard?.writeText(text).then(
                () => setCopied(true),
                () => {},
              )
            }
          >
            {copied ? <Check /> : <Copy />}
            {copied ? "Copied" : "Copy fix prompt"}
          </Button>
        }
      />
      <TooltipContent className="max-w-64">
        Paste it into Claude, Cursor or ChatGPT to get help fixing it
      </TooltipContent>
    </Tooltip>
  );
}

function DeployingItem({
  team,
  project,
  service: s,
}: {
  team: string;
  project: Project;
  service: Service;
}) {
  return (
    <Row icon={<Spinner />}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <p className="font-medium">{s.name} is deploying</p>
        <span className="text-xs text-muted-foreground">
          started <RelativeTime iso={s.deployedAt} />
        </span>
      </div>
      <ServiceLine team={team} project={project} s={s} />
      <p className="text-muted-foreground">
        Build passed, waiting for the health check. The old version keeps serving until then.
      </p>
      <div className="pt-1">
        <Button
          size="sm"
          variant="outline"
          nativeButton={false}
          render={<Link to="/$team/$project/deployments" params={{ team, project: project.id }} />}
        >
          Watch deploy
        </Button>
      </div>
    </Row>
  );
}

function ApprovalItem({
  team,
  project,
  approval: a,
}: {
  team: string;
  project: Project;
  approval: Approval;
}) {
  const [decision, setDecision] = React.useState<"approved" | "rejected">();

  if (decision) {
    return (
      <Row icon={<Check className="size-4 text-muted-foreground" />}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-muted-foreground">
            {decision === "approved" ? "Approved" : "Rejected"}: {a.actor.name} will{" "}
            {decision === "approved" ? "" : "not "}
            {a.action}.
          </p>
          <Button size="sm" variant="ghost" onClick={() => setDecision(undefined)}>
            <Undo2 />
            Undo
          </Button>
        </div>
      </Row>
    );
  }

  return (
    <Row icon={<Bot className="size-4 text-muted-foreground" />}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <p>
          <span className="font-medium">{a.actor.name}</span> wants to {a.action}
        </p>
        <span className="text-xs text-muted-foreground">
          asked <RelativeTime iso={a.requestedAt} />
        </span>
      </div>
      <p className="text-xs text-muted-foreground">{a.detail}</p>
      <div className="flex flex-wrap gap-2 pt-1">
        <Button size="sm" onClick={() => setDecision("approved")}>
          <Check />
          Approve
        </Button>
        <Button size="sm" variant="outline" onClick={() => setDecision("rejected")}>
          <X />
          Reject
        </Button>
        <Button
          size="sm"
          variant="ghost"
          nativeButton={false}
          render={<Link to="/$team/$project/deployments" params={{ team, project: project.id }} />}
        >
          Review changes
        </Button>
      </div>
    </Row>
  );
}
