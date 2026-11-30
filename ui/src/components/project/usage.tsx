// Tiny 24h usage chart for project cards and table rows. Plain SVG on purpose:
// a grid of 12–15 cards doesn't need a chart library.
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { cn } from "cn";

import type { Usage } from "@/data/projects";

const ERROR_THRESHOLD = 0.05;

const compact = new Intl.NumberFormat(undefined, { notation: "compact", maximumFractionDigits: 1 });

function isUnhealthy(usage: Usage) {
  return (usage.errorRate ?? 0) >= ERROR_THRESHOLD;
}

export function Sparkline({
  points,
  max,
  className,
  label,
}: {
  points: number[];
  /** Fixed top of the scale (e.g. 100 for CPU). Defaults to the highest point. */
  max?: number;
  className?: string;
  label?: string;
}) {
  const W = 100;
  const H = 32;
  const pad = 2; // keeps the stroke from being clipped at the top and bottom
  const top = max ?? Math.max(...points, 1);
  const step = W / Math.max(points.length - 1, 1);
  const y = (v: number) => H - pad - (Math.min(v, top) / top) * (H - pad * 2);
  const d = points
    .map((v, i) => `${i ? "L" : "M"}${(i * step).toFixed(2)},${y(v).toFixed(2)}`)
    .join("");

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn("h-8 w-28 overflow-visible", className)}
    >
      <path
        d={d}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinejoin="round"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

function describe(usage: Usage) {
  if (usage.metric === "cpu") return { value: `${usage.current}%`, unit: "CPU" };
  return { value: compact.format(usage.current), unit: "req" };
}

function change(usage: Usage) {
  if (!usage.previous) return undefined;
  return Math.round(((usage.current - usage.previous) / usage.previous) * 100);
}

function ariaLabel(usage: Usage) {
  const { value, unit } = describe(usage);
  const pct = change(usage);
  const err = isUnhealthy(usage) ? `, error rate ${Math.round((usage.errorRate ?? 0) * 100)}%` : "";
  return `${unit} last 24 hours: ${value}${pct !== undefined ? `, ${pct >= 0 ? "up" : "down"} ${Math.abs(pct)}%` : ""}${err}`;
}

function Change({ usage }: { usage: Usage }) {
  const pct = change(usage);
  if (pct === undefined || pct === 0) return null;
  const Icon = pct > 0 ? ArrowUpRight : ArrowDownRight;
  return (
    <span className="inline-flex items-center text-muted-foreground">
      <Icon className="size-3" />
      {Math.abs(pct)}%
    </span>
  );
}

/** Number + change + sparkline, used on project cards. */
export function UsageSummary({ usage }: { usage?: Usage }) {
  if (!usage) {
    return (
      <div className="flex h-8 items-end justify-between text-xs text-muted-foreground">
        <span>No activity</span>
        <span className="mb-1 h-px w-28 bg-border" aria-hidden />
      </div>
    );
  }
  const { value, unit } = describe(usage);
  const bad = isUnhealthy(usage);

  return (
    <div className="flex items-end justify-between gap-3">
      <div className="min-w-0 text-xs">
        <div className="text-muted-foreground">
          {usage.metric === "cpu" ? "CPU now" : "Requests · 24h"}
        </div>
        <div className="flex items-baseline gap-1.5">
          <span className="text-base font-semibold tabular-nums">{value}</span>
          {usage.metric === "requests" && <span className="text-muted-foreground">{unit}</span>}
          <Change usage={usage} />
          {bad && (
            <span className="text-destructive">
              {Math.round((usage.errorRate ?? 0) * 100)}% errors
            </span>
          )}
        </div>
      </div>
      <Sparkline
        points={usage.points}
        max={usage.metric === "cpu" ? 100 : undefined}
        label={ariaLabel(usage)}
        className={cn("shrink-0", bad ? "text-destructive" : "text-foreground/60")}
      />
    </div>
  );
}

/** Compact version for the table: sparkline with the number beside it. */
export function UsageCell({ usage }: { usage?: Usage }) {
  if (!usage) return <span className="text-muted-foreground">—</span>;
  const { value, unit } = describe(usage);
  const bad = isUnhealthy(usage);
  return (
    <div className="flex items-center gap-2">
      <Sparkline
        points={usage.points}
        max={usage.metric === "cpu" ? 100 : undefined}
        label={ariaLabel(usage)}
        className={cn("h-6 w-20", bad ? "text-destructive" : "text-foreground/60")}
      />
      <span className="text-xs whitespace-nowrap tabular-nums text-muted-foreground">
        {value} {usage.metric === "requests" ? unit : ""}
      </span>
    </div>
  );
}
