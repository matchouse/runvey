import { createFileRoute } from "@tanstack/react-router";
import { Network } from "lucide-react";

import { ComingSoon } from "@/components/coming-soon";

export const Route = createFileRoute("/$team/$project/services/$service/networking")({
  component: () => (
    <ComingSoon
      icon={Network}
      title="Networking is coming soon"
      description="Domains, routes and the private address of this service."
    />
  ),
});
