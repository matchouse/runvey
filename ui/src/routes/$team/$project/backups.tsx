import { createFileRoute } from "@tanstack/react-router";
import { DatabaseBackup } from "lucide-react";

import { ComingSoon } from "@/components/coming-soon";
import { PageHeader } from "@/components/page-header";

export const Route = createFileRoute("/$team/$project/backups")({
  component: () => (
    <div className="space-y-6">
      <PageHeader title="Backups" />
      <ComingSoon
        icon={DatabaseBackup}
        title="Backups are coming soon"
        description="Every database and volume in one place: schedule, last success, restore to a new copy
            and test restores."
      />
    </div>
  ),
});
