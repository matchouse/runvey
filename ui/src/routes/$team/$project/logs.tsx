import { createFileRoute } from "@tanstack/react-router";
import { ScrollText } from "lucide-react";

import { ComingSoon } from "@/components/coming-soon";
import { PageHeader } from "@/components/page-header";

export const Route = createFileRoute("/$team/$project/logs")({
  component: () => (
    <div className="space-y-6">
      <PageHeader title="Logs" />
      <ComingSoon
        icon={ScrollText}
        title="Logs are coming soon"
        description="Logs from all services in one place, filterable by service and route."
      />
    </div>
  ),
});
