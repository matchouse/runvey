import { createFileRoute } from "@tanstack/react-router";
import { Settings } from "lucide-react";

import { ComingSoon } from "@/components/coming-soon";
import { PageHeader } from "@/components/page-header";

export const Route = createFileRoute("/$team/$project/settings")({
  component: () => (
    <div className="space-y-6">
      <PageHeader title="Settings" />
      <ComingSoon
        icon={Settings}
        title="Settings are coming soon"
        description="Project name, members, environments and danger zone."
      />
    </div>
  ),
});
