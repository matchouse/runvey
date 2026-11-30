// Shows exactly what a rollback will change before it happens: each service's
// version now → then, variables, and what it won't touch (data, migrations).
import * as React from "react";
import { RotateCcw, TriangleAlert } from "lucide-react";

import { TechIcon } from "@/components/project/parts";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { rollbackPlan, type Release } from "@/data/deployments";

export function RollbackDialog({
  releases,
  target,
  only,
  onOpenChange,
  onConfirm,
}: {
  releases: Release[];
  target: Release | undefined;
  /** Limit to one service, e.g. from that service's own Deployments tab. */
  only?: string;
  onOpenChange: (open: boolean) => void;
  onConfirm: (target: Release, serviceIds: string[], variables: boolean) => void;
}) {
  return (
    <Dialog open={!!target} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        {target && (
          <RollbackForm
            // Fresh selection every time the dialog opens for a release.
            key={target.id}
            releases={releases}
            target={target}
            only={only}
            onConfirm={onConfirm}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function RollbackForm({
  releases,
  target,
  only,
  onConfirm,
}: {
  releases: Release[];
  target: Release;
  only?: string;
  onConfirm: (target: Release, serviceIds: string[], variables: boolean) => void;
}) {
  const plan = rollbackPlan(releases, target);
  const services = only ? plan.services.filter((s) => s.service.id === only) : plan.services;
  const [selected, setSelected] = React.useState(() => new Set(services.map((s) => s.service.id)));
  const [variables, setVariables] = React.useState(!only && plan.variables.length > 0);
  const hasJob = services.some((s) => s.service.kind === "job" && selected.has(s.service.id));

  const toggle = (id: string, on: boolean) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });

  const nothing = services.length === 0 && plan.variables.length === 0;

  return (
    <>
      <DialogHeader>
        <DialogTitle>Roll back to #{target.number}?</DialogTitle>
        <DialogDescription>
          Goes back to the versions from “{target.commit.message}”. It deploys like any release: the
          current version keeps serving until the old one passes its health check.
        </DialogDescription>
      </DialogHeader>

      {nothing ? (
        <p className="text-sm text-muted-foreground">
          Nothing has changed since #{target.number}, so there's nothing to roll back.
        </p>
      ) : (
        <div className="space-y-4">
          {services.length > 0 && (
            <fieldset className="space-y-2">
              <legend className="mb-2 text-xs font-medium text-muted-foreground">
                Services that will change
              </legend>
              {services.map((s) => {
                const id = `rollback-${s.service.id}`;
                return (
                  <label
                    key={s.service.id}
                    htmlFor={id}
                    className="flex cursor-pointer items-center gap-3 rounded-md border px-3 py-2 has-data-checked:bg-muted/40"
                  >
                    <Checkbox
                      id={id}
                      checked={selected.has(s.service.id)}
                      onCheckedChange={(on) => toggle(s.service.id, on)}
                    />
                    <TechIcon tech={s.service.tech} className="size-5 ring-0" />
                    <span className="min-w-0 flex-1 truncate font-medium">{s.service.name}</span>
                    <span className="font-mono text-xs text-muted-foreground">
                      {s.from} → <span className="text-foreground">{s.to}</span>
                    </span>
                  </label>
                );
              })}
            </fieldset>
          )}

          {plan.variables.length > 0 && !only && (
            <label
              htmlFor="rollback-variables"
              className="flex cursor-pointer items-start gap-3 rounded-md border px-3 py-2"
            >
              <Checkbox
                id="rollback-variables"
                checked={variables}
                onCheckedChange={setVariables}
                className="mt-0.5"
              />
              <span className="text-sm">
                Also restore variables
                <span className="block font-mono text-xs text-muted-foreground">
                  {plan.variables.join(", ")}
                </span>
              </span>
            </label>
          )}

          <ul className="space-y-1.5 text-xs text-muted-foreground">
            <li>Databases and their data stay as they are.</li>
            {hasJob && (
              <li className="flex gap-1.5 text-amber-700 dark:text-amber-500">
                <TriangleAlert className="mt-px size-3.5 shrink-0" />
                Migrations aren't undone. If a newer release changed the database, check the older
                code still works with it.
              </li>
            )}
          </ul>
        </div>
      )}

      <DialogFooter>
        <DialogClose render={<Button variant="outline">Cancel</Button>} />
        <Button
          disabled={nothing || (selected.size === 0 && !variables)}
          onClick={() => onConfirm(target, [...selected], variables)}
        >
          <RotateCcw />
          {selected.size > 0
            ? `Roll back ${selected.size} ${selected.size === 1 ? "service" : "services"}`
            : "Roll back variables"}
        </Button>
      </DialogFooter>
    </>
  );
}
