import { createFileRoute, redirect } from "@tanstack/react-router";

const LAST_TEAM_KEY = "runvey:last-team";

export const Route = createFileRoute("/")({
  beforeLoad: () => {
    let team: string | null = null;
    try {
      team = localStorage.getItem(LAST_TEAM_KEY);
    } catch {
      // localStorage can throw (private browsing, blocked storage); fall back to "personal".
    }

    throw redirect({
      to: "/$team",
      params: { team: team ?? "personal" },
      replace: true,
    });
  },
});
