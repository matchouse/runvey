import { createFileRoute } from "@tanstack/react-router";
import { Server } from "lucide-react";

import { ComingSoon } from "@/components/coming-soon";
import { PageHeader } from "@/components/page-header";

export const Route = createFileRoute("/$team/$project/servers")({
  component: () => (
    <div className="space-y-6">
      <PageHeader title="Servers" />
      <ComingSoon
        icon={Server}
        title="Servers are coming soon"
        description="Which service runs on which server, and how much capacity is left."
      />
    </div>
  ),
});
