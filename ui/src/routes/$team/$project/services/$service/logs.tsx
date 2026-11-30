import { createFileRoute } from "@tanstack/react-router";
import { ScrollText } from "lucide-react";

import { ComingSoon } from "@/components/coming-soon";

export const Route = createFileRoute("/$team/$project/services/$service/logs")({
  component: () => (
    <ComingSoon
      icon={ScrollText}
      title="Logs are coming soon"
      description="Live build and runtime logs for this service."
    />
  ),
});
