import { useState } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { providers, type GitProvider } from "./providers";
import { RepoList } from "./repo-list";

const providerBtn = "w-64 rounded-full text-white";

export function GitProviders() {
  const [selected, setSelected] = useState<GitProvider | null>(null);

  if (selected) {
    return <RepoList provider={selected} onBack={() => setSelected(null)} />;
  }

  return (
    <div className="bg-accent/50 border rounded-md p-4 py-8 flex flex-col gap-4 items-center">
      {providers.map((provider) => (
        <Button
          key={provider.id}
          size="lg"
          className={cn(providerBtn, provider.className)}
          onClick={() => setSelected(provider)}
        >
          {provider.icon}
          {provider.name}
        </Button>
      ))}

      <Button variant="link" className="px-0 text-muted-foreground hover:text-foreground">
        Manage connections
      </Button>
    </div>
  );
}
