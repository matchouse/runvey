import { createFileRoute } from "@tanstack/react-router";
import { ChartLine } from "lucide-react";

import { ComingSoon } from "@/components/coming-soon";

export const Route = createFileRoute("/$team/$project/services/$service/metrics")({
  component: () => (
    <ComingSoon
      icon={ChartLine}
      title="Metrics are coming soon"
      description="CPU, memory, requests and errors for this service."
    />
  ),
});
