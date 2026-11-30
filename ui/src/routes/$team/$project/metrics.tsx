import { createFileRoute } from "@tanstack/react-router";
import { ChartLine } from "lucide-react";

import { ComingSoon } from "@/components/coming-soon";
import { PageHeader } from "@/components/page-header";

export const Route = createFileRoute("/$team/$project/metrics")({
  component: () => (
    <div className="space-y-6">
      <PageHeader title="Metrics & alerts" />
      <ComingSoon
        icon={ChartLine}
        title="Metrics are coming soon"
        description="Requests, errors, latency and resource usage across the project."
      />
    </div>
  ),
});
