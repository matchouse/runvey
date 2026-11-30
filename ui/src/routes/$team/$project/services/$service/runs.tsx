import { createFileRoute } from "@tanstack/react-router";
import { History } from "lucide-react";

import { ComingSoon } from "@/components/coming-soon";

export const Route = createFileRoute("/$team/$project/services/$service/runs")({
  component: () => (
    <ComingSoon
      icon={History}
      title="Runs are coming soon"
      description="Each run of this job with its start time, duration, exit code and logs."
    />
  ),
});
