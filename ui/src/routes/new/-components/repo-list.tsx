import { ArrowLeft, Lock, Search } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group";
import { ScrollArea } from "@/components/ui/scroll-area";

import type { GitProvider } from "./providers";

type Repo = {
  name: string;
  private: boolean;
  language: string;
  updated: string;
};

// Static placeholder until the provider APIs are connected.
const repos: Repo[] = [
  { name: "web", private: false, language: "TypeScript", updated: "2h ago" },
  { name: "api", private: true, language: "Go", updated: "5h ago" },
  { name: "dashboard", private: true, language: "TypeScript", updated: "1d ago" },
  { name: "billing-worker", private: true, language: "Python", updated: "3d ago" },
  { name: "docs", private: false, language: "MDX", updated: "1w ago" },
  { name: "landing", private: false, language: "Astro", updated: "2w ago" },
  { name: "mobile-backend", private: true, language: "Rust", updated: "1mo ago" },
  { name: "api", private: true, language: "Go", updated: "5h ago" },
  { name: "dashboard", private: true, language: "TypeScript", updated: "1d ago" },
  { name: "billing-worker", private: true, language: "Python", updated: "3d ago" },
  { name: "docs", private: false, language: "MDX", updated: "1w ago" },
  { name: "landing", private: false, language: "Astro", updated: "2w ago" },
  { name: "mobile-backend", private: true, language: "Rust", updated: "1mo ago" },
  { name: "api", private: true, language: "Go", updated: "5h ago" },
  { name: "dashboard", private: true, language: "TypeScript", updated: "1d ago" },
  { name: "billing-worker", private: true, language: "Python", updated: "3d ago" },
  { name: "docs", private: false, language: "MDX", updated: "1w ago" },
  { name: "landing", private: false, language: "Astro", updated: "2w ago" },
  { name: "mobile-backend", private: true, language: "Rust", updated: "1mo ago" },
  { name: "api", private: true, language: "Go", updated: "5h ago" },
  { name: "dashboard", private: true, language: "TypeScript", updated: "1d ago" },
  { name: "billing-worker", private: true, language: "Python", updated: "3d ago" },
  { name: "docs", private: false, language: "MDX", updated: "1w ago" },
  { name: "landing", private: false, language: "Astro", updated: "2w ago" },
  { name: "mobile-backend", private: true, language: "Rust", updated: "1mo ago" },
];

const account = "acme";

export function RepoList({ provider, onBack }: { provider: GitProvider; onBack: () => void }) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const visible = q ? repos.filter((r) => r.name.toLowerCase().includes(q)) : repos;

  return (
    <div className="rounded-md border">
      <div className="flex items-center gap-2 border-b p-2">
        <Button variant="ghost" size="icon" onClick={onBack} aria-label="Back to providers">
          <ArrowLeft />
        </Button>
        <span className="flex items-center gap-2 text-sm font-medium [&_svg]:size-4">
          {provider.icon}
          {account}
        </span>
        <InputGroup className="ml-auto max-w-64">
          <InputGroupAddon>
            <Search />
          </InputGroupAddon>
          <InputGroupInput
            placeholder="Search repositories"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
          />
        </InputGroup>
      </div>

      {visible.length === 0 ? (
        <p className="p-8 text-center text-sm text-muted-foreground">
          No repositories match “{query}”.
        </p>
      ) : (
        // The viewport is capped (not the root, whose viewport is size-full) at 7.5 rows,
        // so the half-visible last row hints that the list scrolls.
        <ScrollArea className="**:data-[slot=scroll-area-viewport]:max-h-105 **:data-[slot=scroll-area-viewport]:overscroll-contain">
          <ul className="divide-y">
            {visible.map((repo, i) => (
              <li key={`${repo.name}-${i}`} className="flex h-14 items-center gap-3 px-4">
                <span className="min-w-0 truncate text-sm font-medium">{repo.name}</span>
                {repo.private && (
                  <Lock className="size-3.5 shrink-0 text-muted-foreground" aria-label="Private" />
                )}
                <span className="ml-auto hidden shrink-0 text-xs text-muted-foreground sm:inline">
                  {repo.language} · {repo.updated}
                </span>
                <Button
                  size="sm"
                  className="ml-auto shrink-0 sm:ml-0"
                  nativeButton={false}
                  render={
                    <Link
                      to="/new/import"
                      search={{ provider: provider.id, repo: `${account}/${repo.name}` }}
                    />
                  }
                >
                  Import
                </Button>
              </li>
            ))}
          </ul>
        </ScrollArea>
      )}
    </div>
  );
}
