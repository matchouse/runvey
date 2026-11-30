import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { createFileRoute } from "@tanstack/react-router";

import { apps, services } from "./-components/catalog-data";
import { CatalogGrid } from "./-components/catalog-grid";
import { GitProviders } from "./-components/git-providers";
import { RepoUrlInput } from "./-components/repo-url-input";

export const Route = createFileRoute("/new/")({
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <div className="max-w-3xl mx-auto py-4 space-y-4">
      <section>
        <h1 className="font-heading text-3xl font-semibold mb-4 ">What are we shipping today?</h1>
        <RepoUrlInput />
      </section>
      <section>
        <h1 className="font-heading text-2xl font-semibold mb-4">Import git repository</h1>
        <GitProviders />
      </section>
      <Separator />
      <Tabs defaultValue="services">
        <TabsList variant="line" className="mb-2">
          <TabsTrigger value="services">Services</TabsTrigger>
          <TabsTrigger value="apps">Apps</TabsTrigger>
        </TabsList>
        <TabsContent value="services">
          <CatalogGrid items={services} />
        </TabsContent>
        <TabsContent value="apps">
          <CatalogGrid items={apps} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
