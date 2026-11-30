import { kindInfo, type Service, type ServiceKind, type ServiceStatus } from "@/data/projects";
import { describeCron } from "@/lib/cron";

/** "Reports · Cron job", or just "Database" when the role and kind say the same thing. */
export function roleAndKind(s: Service) {
  const kind = kindInfo(s.kind).label;
  return s.role.toLowerCase() === kind.toLowerCase() ? kind : `${s.role} · ${kind}`;
}

/** One line under a service name: role, how it runs, and where (or when, for cron jobs). */
export function serviceSummary(s: Service) {
  const when = s.kind === "cron" && s.schedule ? describeCron(s.schedule) : s.server;
  return `${roleAndKind(s)} · ${when}`;
}

const serviceLabel: Record<ServiceStatus, string> = {
  running: "Running",
  deploying: "Deploying",
  failed: "Failed",
  stopped: "Stopped",
};

// "Running" reads wrong for things that aren't a long-running process.
const runningLabel: Partial<Record<ServiceKind, string>> = {
  static: "Live",
  cron: "Scheduled",
  job: "Succeeded",
};

export function serviceStatusLabel(status: ServiceStatus, kind?: ServiceKind) {
  return (status === "running" && kind && runningLabel[kind]) || serviceLabel[status];
}
