import { useEffect, useState } from "react";

export type StepStatus = "pending" | "running" | "done";

export type DeployStep = {
  id: string;
  label: string;
  status: StepStatus;
  durationMs: number;
};

export type LogLine = { id: number; at: number; text: string };

type StepPlan = { id: string; label: string; ms: number; logs: string[] };

/**
 * Simulates a deployment so the progress UI can be built before the backend exists.
 * Replace with a subscription to the real deploy events (SSE/WebSocket) later;
 * the returned shape is what the page renders.
 */
export function useFakeDeploy(repo: string, branch = "main") {
  const [plan] = useState<StepPlan[]>(() => [
    { id: "queue", label: "Queued", ms: 800, logs: ["Waiting for a build slot…"] },
    {
      id: "clone",
      label: "Cloning repository",
      ms: 1400,
      logs: [`Cloning ${repo || "repository"} (branch ${branch})`, "Cloned in 1.2s"],
    },
    {
      id: "install",
      label: "Installing dependencies",
      ms: 2800,
      logs: [
        "Detected pnpm-lock.yaml",
        "Running pnpm install --frozen-lockfile",
        "Packages: +412",
        "Done in 6.3s",
      ],
    },
    {
      id: "build",
      label: "Building",
      ms: 3400,
      logs: [
        "Running pnpm build",
        "vite building for production…",
        "✓ 128 modules transformed",
        "dist/index.html  0.46 kB",
        "dist/assets/index.js  142.31 kB",
        "Image built: 142 MB",
      ],
    },
    {
      id: "deploy",
      label: "Deploying",
      ms: 2000,
      logs: [
        "Starting container",
        "Health check 1/3 passed",
        "Health check 3/3 passed",
        "Routing traffic",
      ],
    },
  ]);

  const [current, setCurrent] = useState(0); // index of the running step; plan.length = finished
  const [logs, setLogs] = useState<LogLine[]>([]);

  useEffect(() => {
    const timers: number[] = [];
    let offset = 0;
    let id = 0;
    plan.forEach((step, i) => {
      step.logs.forEach((text, j) => {
        const at = offset + (step.ms / step.logs.length) * j;
        const lineId = id++;
        timers.push(window.setTimeout(() => setLogs((l) => [...l, { id: lineId, at, text }]), at));
      });
      offset += step.ms;
      timers.push(window.setTimeout(() => setCurrent(i + 1), offset));
    });
    return () => timers.forEach(clearTimeout);
  }, [plan]);

  const steps: DeployStep[] = plan.map((s, i) => ({
    id: s.id,
    label: s.label,
    durationMs: s.ms,
    status: i < current ? "done" : i === current ? "running" : "pending",
  }));

  return {
    steps,
    logs,
    done: current >= plan.length,
    totalMs: plan.reduce((sum, s) => sum + s.ms, 0),
  };
}
