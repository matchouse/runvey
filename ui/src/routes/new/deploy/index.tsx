import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight, Check, Circle, Loader2 } from "lucide-react";
import { useEffect, useRef } from "react";

import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

import { providers, type GitProvider } from "../-components/providers";
import { HeroDots } from "../-components/hero-dots";
import { useFakeDeploy, type DeployStep, type LogLine } from "../-components/use-fake-deploy";

type DeploySearch = { provider: GitProvider["id"]; repo: string; name: string };

export const Route = createFileRoute("/new/deploy/")({
  validateSearch: (search: Record<string, unknown>): DeploySearch => ({
    provider: providers.some((p) => p.id === search.provider)
      ? (search.provider as GitProvider["id"])
      : "github",
    repo: typeof search.repo === "string" ? search.repo : "",
    name: typeof search.name === "string" ? search.name : "",
  }),
  component: RouteComponent,
});

// Placeholder until the backend returns the project's real domain.
const projectUrl = (name: string) => `https://${name || "project"}.runvey.local`;

const seconds = (ms: number) => `${(ms / 1000).toFixed(1)}s`;

function RouteComponent() {
  const { provider: providerId, repo, name } = Route.useSearch();
  const provider = providers.find((p) => p.id === providerId)!;
  const { steps, logs, done, totalMs } = useFakeDeploy(repo);
  const url = projectUrl(name);

  return (
    <div className="relative isolate overflow-x-clip">
      {/* Full-width cloud from the header down: grey while deploying, colour when live. */}
      <HeroDots live={done} className="inset-x-0 top-0 -z-10 h-80" />
      <div className="relative max-w-3xl mx-auto px-4 py-4 space-y-6">
        {done ? (
          <section className="pt-6">
            <p className="text-sm text-muted-foreground">Deployed in {seconds(totalMs)}</p>
            <h1 className="font-heading text-3xl font-semibold mt-1">Your project is live</h1>
            <a
              href={url}
              target="_blank"
              rel="noreferrer"
              className="mt-2 inline-flex items-center gap-1 font-mono text-sm hover:underline underline-offset-4"
            >
              {url.replace("https://", "")}
              <ArrowUpRight className="size-3.5" />
            </a>
            <div className="mt-6 flex flex-wrap gap-2">
              <Button
                nativeButton={false}
                render={<a href={url} target="_blank" rel="noreferrer" />}
              >
                Visit <ArrowUpRight />
              </Button>
              <Button variant="outline" nativeButton={false} render={<Link to="/" />}>
                Go to dashboard
              </Button>
            </div>
          </section>
        ) : (
          <section className="pt-6">
            <h1 className="font-heading text-3xl font-semibold mb-1">
              Deploying {name || "your project"}
            </h1>
            <p className="flex items-center gap-2 text-sm text-muted-foreground [&_svg]:size-3.5">
              {provider.icon}
              <span className="truncate">{repo || "No repository"}</span>
              <span aria-hidden>·</span>
              <span className="font-mono">main</span>
            </p>
          </section>
        )}

        <StepList steps={steps} />
        <BuildLogs logs={logs} running={!done} />
      </div>
    </div>
  );
}

function StepList({ steps }: { steps: DeployStep[] }) {
  return (
    <ol className="divide-y rounded-md border bg-background" aria-label="Deployment steps">
      {steps.map((step) => (
        <li key={step.id} className="flex h-11 items-center gap-3 px-4 text-sm">
          <StepIcon status={step.status} />
          <span className={cn(step.status === "pending" && "text-muted-foreground")}>
            {step.label}
          </span>
          <span className="ml-auto font-mono text-xs text-muted-foreground">
            {step.status === "done"
              ? seconds(step.durationMs)
              : step.status === "running"
                ? "Running"
                : ""}
          </span>
        </li>
      ))}
    </ol>
  );
}

function StepIcon({ status }: { status: DeployStep["status"] }) {
  if (status === "done") {
    return (
      <span className="flex size-4 items-center justify-center rounded-full bg-foreground text-background">
        <Check className="size-3" strokeWidth={3} aria-label="Done" />
      </span>
    );
  }
  if (status === "running") {
    return <Loader2 className="size-4 animate-spin text-foreground" aria-label="Running" />;
  }
  return <Circle className="size-4 text-muted-foreground/50" aria-label="Pending" />;
}

function BuildLogs({ logs, running }: { logs: LogLine[]; running: boolean }) {
  const rootRef = useRef<HTMLDivElement>(null);

  // Keep the newest line in view while the deploy runs.
  useEffect(() => {
    if (!running) return;
    const viewport = rootRef.current?.querySelector<HTMLElement>(
      "[data-slot=scroll-area-viewport]",
    );
    if (viewport) viewport.scrollTop = viewport.scrollHeight;
  }, [logs, running]);

  return (
    <section className="rounded-md border bg-background">
      <h2 className="border-b px-4 py-2.5 text-sm font-medium">Build logs</h2>
      <div ref={rootRef}>
        <ScrollArea className="**:data-[slot=scroll-area-viewport]:max-h-72">
          <pre className="p-4 font-mono text-xs leading-6" aria-live="polite">
            {logs.map((line) => (
              <div key={line.id} className="flex gap-4">
                <span className="w-12 shrink-0 text-right text-muted-foreground tabular-nums">
                  {seconds(line.at)}
                </span>
                <span className="whitespace-pre-wrap break-all">{line.text}</span>
              </div>
            ))}
            {running && <div className="ml-16 animate-pulse text-muted-foreground">▍</div>}
          </pre>
        </ScrollArea>
      </div>
    </section>
  );
}
