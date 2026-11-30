import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/sidebar";
import { Separator } from "@/components/ui/separator";
import AppHeader from "@/components/header";
import { AppBreadcrumbs } from "@/components/app-breadcrumbs";

export default function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider className="h-svh overflow-hidden">
      <AppSidebar />
      <SidebarInset className="min-h-0 overflow-hidden">
        <header className="flex h-12 shrink-0 items-center gap-2 border-b px-2">
          <SidebarTrigger />
          <Separator orientation="vertical" />
          <AppHeader left={<AppBreadcrumbs />} createNew />
        </header>
        <div
          id="app-content"
          data-scroll-restoration-id="app-content"
          className="min-h-0 flex-1 overflow-y-auto p-4"
        >
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
