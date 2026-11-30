import AppHeader from "@/components/header";
import Logo from "@/components/logo";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ContextSwitcher } from "@/components/ui/context-switcher";
import { createFileRoute, Outlet } from "@tanstack/react-router";
import { ChevronsUpDown } from "lucide-react";

// Shared header for every step of the new-project flow (/new, /new/import).
export const Route = createFileRoute("/new")({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <>
      <header className="flex h-12 shrink-0 items-center gap-2 border-b px-2">
        <AppHeader
          left={
            <div className="flex min-w-0 items-center gap-1">
              <a href="/" aria-label="Runvey home" className="shrink-0 rounded-md p-1 h-7.5">
                <Logo variant="mark" />
              </a>
              <span aria-hidden="true" className="text-lg font-light text-muted-foreground/50">
                /
              </span>
              <p className="min-w-0 max-w-48 truncate font-heading font-medium text-sm">Acme</p>
              <Badge variant={"outline"} className="hidden sm:inline-flex">
                Hobby
              </Badge>
              <ContextSwitcher
                items={[{ id: "acme", name: "Acme Inc.", icon: <Avatar />, badge: "Hobby" }]}
                selectedId="acme"
                onSelect={(id) => {
                  console.log(id);
                }}
                trigger={
                  <Button size="icon" variant="ghost">
                    <ChevronsUpDown />
                  </Button>
                }
                searchPlaceholder="Teams"
                createAction={{
                  label: "Create Team",
                  description: "Collaborate with others in a shared workspace",
                  onSelect: () => {},
                }}
              />
            </div>
          }
          title="New Project"
        />
      </header>
      <Outlet />
    </>
  );
}
