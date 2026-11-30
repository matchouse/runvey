import { createFileRoute } from "@tanstack/react-router";
import { Braces } from "lucide-react";

import { ComingSoon } from "@/components/coming-soon";

export const Route = createFileRoute("/$team/$project/services/$service/variables")({
  component: () => (
    <ComingSoon
      icon={Braces}
      title="Variables are coming soon"
      description="Environment variables for this service."
    />
  ),
});
