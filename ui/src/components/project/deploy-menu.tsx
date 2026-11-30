import {
  ChevronDown,
  ListChecks,
  RefreshCw,
  Rocket,
  RotateCcw,
  SquareTerminal,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Project } from "@/data/projects";

/** The project's main action. Each choice also exists as a CLI command. */
export function DeployMenu({
  project,
  onRollback,
}: {
  project: Project;
  /** Roll back to the previous release; hidden when there's nothing to go back to. */
  onRollback?: () => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button>
            <Rocket />
            Deploy
            <ChevronDown data-icon="inline-end" />
          </Button>
        }
      />
      <DropdownMenuContent align="end" className="min-w-56">
        <DropdownMenuItem className="p-2">
          <Rocket />
          <div>
            <p>Deploy changes</p>
            <p className="text-xs text-muted-foreground">Only services with new commits</p>
          </div>
        </DropdownMenuItem>
        <DropdownMenuItem className="p-2">
          <ListChecks />
          Choose services…
        </DropdownMenuItem>
        <DropdownMenuItem className="p-2">
          <RefreshCw />
          Redeploy everything
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="p-2" onClick={onRollback} disabled={!onRollback}>
          <RotateCcw />
          Roll back to previous release
        </DropdownMenuItem>
        <DropdownMenuItem
          className="p-2"
          onClick={() => navigator.clipboard?.writeText(`runvey deploy --project ${project.name}`)}
        >
          <SquareTerminal />
          Copy as CLI command
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
