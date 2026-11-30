import { createFileRoute } from "@tanstack/react-router";
import { DatabaseBackup } from "lucide-react";

import { ComingSoon } from "@/components/coming-soon";

export const Route = createFileRoute("/$team/$project/services/$service/backups")({
  component: () => (
    <ComingSoon
      icon={DatabaseBackup}
      title="Backups are coming soon"
      description="Scheduled and on-demand backups of this database, with one-click restore."
    />
  ),
});
