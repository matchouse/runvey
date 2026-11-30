import { createFileRoute } from "@tanstack/react-router";
import { Settings } from "lucide-react";

import { ComingSoon } from "@/components/coming-soon";

export const Route = createFileRoute("/$team/$project/services/$service/settings")({
  component: () => (
    <ComingSoon
      icon={Settings}
      title="Settings are coming soon"
      description="Source, build, resources and placement for this service."
    />
  ),
});
