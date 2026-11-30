// Plain-English text for the cron schedules people write most often.
// Anything else falls back to the raw expression.
const pad = (n: string) => n.padStart(2, "0");
const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

// TODO: unit test
export function describeCron(expr: string): string {
  const [min, hour, dom, mon, dow] = expr.trim().split(/\s+/);
  if ([min, hour, dom, mon, dow].some((p) => p === undefined)) return expr;
  const num = (p: string) => /^\d+$/.test(p);
  const at = num(min) && num(hour) ? `at ${pad(hour)}:${pad(min)}` : undefined;

  if (expr.trim() === "* * * * *") return "Every minute";
  const everyMin = /^\*\/(\d+)$/.exec(min);
  if (everyMin && hour === "*" && dom === "*" && mon === "*" && dow === "*")
    return `Every ${everyMin[1]} minutes`;
  if (num(min) && hour === "*" && dom === "*" && mon === "*" && dow === "*")
    return min === "0" ? "Every hour" : `Every hour at :${pad(min)}`;
  const everyHour = /^\*\/(\d+)$/.exec(hour);
  if (num(min) && everyHour && dom === "*" && mon === "*" && dow === "*")
    return `Every ${everyHour[1]} hours`;
  if (at && dom === "*" && mon === "*" && dow === "*") return `Daily ${at}`;
  if (at && dom === "*" && mon === "*" && num(dow)) return `${days[Number(dow) % 7]}s ${at}`;
  if (at && num(dom) && mon === "*" && dow === "*")
    return dom === "1" ? `Monthly on the 1st ${at}` : `Monthly on day ${dom} ${at}`;
  return expr;
}
