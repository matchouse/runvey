import { createFileRoute } from "@tanstack/react-router";
import { Route as RouteIcon } from "lucide-react";

import { ComingSoon } from "@/components/coming-soon";
import { PageHeader } from "@/components/page-header";

export const Route = createFileRoute("/$team/$project/routing")({
  component: () => (
    <div className="space-y-6">
      <PageHeader title="Routing" />
      <ComingSoon
        icon={RouteIcon}
        title="Routing is coming soon"
        description="Map domains and paths to services, and test which service handles a URL."
      />
    </div>
  ),
});
