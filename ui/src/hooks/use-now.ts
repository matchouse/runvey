import * as React from "react";

// One shared clock that ticks each minute, so every "x min ago" on the page
// stays fresh from a single timer instead of one per row, and nothing calls
// Date.now() during render.
let now = Date.now();
const listeners = new Set<() => void>();
setInterval(() => {
  now = Date.now();
  listeners.forEach((l) => l());
}, 60_000);

const subscribe = (l: () => void) => (listeners.add(l), () => void listeners.delete(l));

/** Current time in ms, updated once a minute. */
export function useNow() {
  return React.useSyncExternalStore(subscribe, () => now);
}
