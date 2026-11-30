// Release history plus the actions on it. Until the control plane exists the
// actions are simulated: a rollback or an approved deploy shows up on top as
// "Deploying" and goes live a few seconds later.
import * as React from "react";

import { actors } from "@/data/overview";
import {
  projectReleases,
  rollbackPlan,
  type Release,
  type ReleaseService,
  type Step,
} from "@/data/deployments";
import type { Project } from "@/data/projects";

const FAKE_DEPLOY_MS = 4000;

const finish = (steps: Step[]): Step[] =>
  steps.map((s) => ({ ...s, status: "done", seconds: s.seconds ?? 3 }));

export function useReleases(project: Project) {
  const [releases, setReleases] = React.useState(() => projectReleases(project));
  const [rollbackTarget, setRollbackTarget] = React.useState<Release>();
  const timers = React.useRef<number[]>([]);
  React.useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // Mark a release live once its fake deploy is done; the old live one becomes "Previous".
  const goLive = (id: string) => {
    timers.current.push(
      window.setTimeout(() => {
        setReleases((list) =>
          list.map((r) => {
            if (r.id === id) {
              return {
                ...r,
                status: "live",
                current: true,
                seconds: Math.round(FAKE_DEPLOY_MS / 1000) + 30,
                services: r.services.map((s) => ({
                  ...s,
                  outcome: "live",
                  steps: finish(s.steps),
                })),
              };
            }
            return r.current ? { ...r, current: false, status: "superseded" } : r;
          }),
        );
      }, FAKE_DEPLOY_MS),
    );
  };

  const rollback = (target: Release, serviceIds: string[], variables: boolean) => {
    const plan = rollbackPlan(releases, target);
    const number = Math.max(...releases.map((r) => r.number)) + 1;
    const services: ReleaseService[] = plan.services
      .filter((s) => serviceIds.includes(s.service.id))
      .map((s) => ({
        service: s.service,
        from: s.from,
        to: s.to,
        outcome: "running",
        // An old image is already built, so a rollback skips straight to starting it.
        steps: [
          { label: "Reuse build", status: "done", seconds: 0 },
          { label: "Start", status: "running" },
          { label: "Health check", status: "pending" },
          { label: "Switch traffic", status: "pending" },
        ],
      }));
    const release: Release = {
      id: `${project.id}/release/${number}`,
      number,
      status: "deploying",
      current: false,
      actor: actors.you,
      trigger: "rollback",
      rollbackOf: target.number,
      commit: { ...target.commit },
      startedAt: new Date().toISOString(),
      services,
      unchanged: project.services.filter((s) => !serviceIds.includes(s.id)),
      variables: variables ? plan.variables : [],
    };
    setReleases((list) => [release, ...list]);
    setRollbackTarget(undefined);
    goLive(release.id);
  };

  const approve = (target: Release) => {
    setReleases((list) =>
      list.map((r) =>
        r.id === target.id
          ? {
              ...r,
              status: "deploying",
              startedAt: new Date().toISOString(),
              services: r.services.map((s) => ({
                ...s,
                outcome: "running",
                steps: s.steps.map((st, i) => (i === 0 ? { ...st, status: "running" } : st)),
              })),
            }
          : r,
      ),
    );
    goLive(target.id);
  };

  const reject = (target: Release) => setReleases((list) => list.filter((r) => r.id !== target.id));

  // "Roll back to previous release": the newest release before the current one.
  const previous = releases.find(
    (r, i) => i > releases.findIndex((x) => x.current) && r.status === "superseded",
  );

  return {
    releases,
    rollbackTarget,
    setRollbackTarget,
    rollback,
    approve,
    reject,
    previous,
  };
}
