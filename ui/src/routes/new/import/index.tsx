import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronDown, GitBranch } from "lucide-react";
import { useState, type HTMLAttributes, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { EnvEditor } from "../-components/env-editor";
import { newEnvVar, type EnvVar } from "../-components/env-vars";
import { providers, type GitProvider } from "../-components/providers";

type ImportSearch = { provider: GitProvider["id"]; repo: string };

export const Route = createFileRoute("/new/import/")({
  validateSearch: (search: Record<string, unknown>): ImportSearch => ({
    provider: providers.some((p) => p.id === search.provider)
      ? (search.provider as GitProvider["id"])
      : "github",
    repo: typeof search.repo === "string" ? search.repo : "",
  }),
  component: RouteComponent,
});

// Static placeholder until branches come from the provider API.
const branches = ["main", "develop", "staging"];

// Project names become subdomains, so keep them DNS-safe.
const toSlug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 63);
const NAME_RE = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;

function RouteComponent() {
  const { provider: providerId, repo } = Route.useSearch();
  const navigate = Route.useNavigate();
  const provider = providers.find((p) => p.id === providerId)!;
  const repoName = repo.split("/").at(-1) ?? "";

  const [name, setName] = useState(() => toSlug(repoName));
  const [branch, setBranch] = useState("main");
  const [rootDir, setRootDir] = useState("./");
  const [installCmd, setInstallCmd] = useState("");
  const [buildCmd, setBuildCmd] = useState("");
  const [startCmd, setStartCmd] = useState("");
  const [port, setPort] = useState("");
  const [env, setEnv] = useState<EnvVar[]>(() => [newEnvVar()]);

  const nameError =
    name && !NAME_RE.test(name)
      ? "Use lowercase letters, numbers and hyphens. Start and end with a letter or number."
      : "";
  const canDeploy = Boolean(repo) && NAME_RE.test(name);

  return (
    <div className="max-w-3xl mx-auto px-4 py-4 space-y-6">
      <section>
        <h1 className="font-heading text-3xl font-semibold mb-1">Configure your project</h1>
        <p className="text-sm text-muted-foreground">
          Review the settings below. You can change all of them later.
        </p>
      </section>

      <section className="flex flex-wrap items-center gap-3 rounded-md border bg-accent/50 p-3">
        <span className="flex min-w-0 items-center gap-2 text-sm font-medium [&_svg]:size-4 [&_svg]:shrink-0">
          {provider.icon}
          <span className="truncate">{repo || "No repository selected"}</span>
        </span>
        <Select value={branch} onValueChange={(v) => v && setBranch(v)}>
          <SelectTrigger size="sm" aria-label="Branch">
            <GitBranch />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {branches.map((b) => (
              <SelectItem key={b} value={b}>
                {b}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Link to="/new" className="ml-auto text-sm text-muted-foreground hover:text-foreground">
          Change
        </Link>
      </section>

      <form
        className="space-y-6"
        onSubmit={(e) => {
          e.preventDefault();
          if (!canDeploy) return;
          // TODO: create the project through the backend, then follow its real deploy.
          navigate({ to: "/new/deploy", search: { provider: providerId, repo, name } });
        }}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="project-name">Project name</Label>
            <Input
              id="project-name"
              value={name}
              onChange={(e) => setName(e.target.value.toLowerCase())}
              aria-invalid={Boolean(nameError)}
              aria-describedby="project-name-hint"
              autoComplete="off"
              spellCheck={false}
            />
            <p
              id="project-name-hint"
              className={nameError ? "text-xs text-destructive" : "text-xs text-muted-foreground"}
            >
              {nameError || "Used in your project's URL."}
            </p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="root-dir">Root directory</Label>
            <Input
              id="root-dir"
              value={rootDir}
              onChange={(e) => setRootDir(e.target.value)}
              className="font-mono"
              autoComplete="off"
              spellCheck={false}
            />
            <p className="text-xs text-muted-foreground">For monorepos, the folder with the app.</p>
          </div>
        </div>

        <Section
          title="Build and run"
          description="Leave blank to auto-detect from your repository."
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              id="install-cmd"
              label="Install command"
              value={installCmd}
              onChange={setInstallCmd}
              placeholder="Auto-detect"
            />
            <Field
              id="build-cmd"
              label="Build command"
              value={buildCmd}
              onChange={setBuildCmd}
              placeholder="Auto-detect"
            />
            <Field
              id="start-cmd"
              label="Start command"
              value={startCmd}
              onChange={setStartCmd}
              placeholder="Auto-detect"
            />
            <Field
              id="port"
              label="Port"
              value={port}
              onChange={(v) => setPort(v.replace(/\D/g, "").slice(0, 5))}
              placeholder="Auto-detect"
              inputMode="numeric"
            />
          </div>
        </Section>

        <Section
          title="Environment variables"
          description="Available at build time and at runtime."
        >
          <EnvEditor vars={env} onChange={setEnv} />
        </Section>

        <Button type="submit" size="lg" className="w-full" disabled={!canDeploy}>
          Deploy
        </Button>
      </form>
    </div>
  );
}

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <Collapsible className="rounded-md border">
      <CollapsibleTrigger className="group flex w-full items-center gap-3 p-4 text-left">
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-medium">{title}</span>
          <span className="block text-xs text-muted-foreground">{description}</span>
        </span>
        <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform group-data-panel-open:rotate-180" />
      </CollapsibleTrigger>
      <CollapsibleContent className="border-t p-4">{children}</CollapsibleContent>
    </Collapsible>
  );
}

function Field({
  id,
  label,
  value,
  onChange,
  placeholder,
  inputMode,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  inputMode?: HTMLAttributes<HTMLInputElement>["inputMode"];
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        inputMode={inputMode}
        className="font-mono"
        autoComplete="off"
        spellCheck={false}
      />
    </div>
  );
}
