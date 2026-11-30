import { createFileRoute } from "@tanstack/react-router";
import { Braces } from "lucide-react";

import { ComingSoon } from "@/components/coming-soon";
import { PageHeader } from "@/components/page-header";

export const Route = createFileRoute("/$team/$project/variables")({
  component: () => (
    <div className="space-y-6">
      <PageHeader title="Variables" />
      <ComingSoon
        icon={Braces}
        title="Variables are coming soon"
        description="Shared and per-service environment variables, with references between services."
      />
    </div>
  ),
});
