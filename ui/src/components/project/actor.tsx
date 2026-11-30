// Who did something: a person, an automation (CI, schedules, Runvey itself) or
// an AI agent. Built on shadcn's Avatar so people get their photo or initials,
// and agents are always marked, even when they have their own logo.
import type { LucideIcon } from "lucide-react";
import { Bot, Workflow } from "lucide-react";

import { Avatar, AvatarBadge, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { Actor, ActorType } from "@/data/overview";

const typeIcon: Partial<Record<ActorType, LucideIcon>> = { ci: Workflow, agent: Bot };
const typeLabel: Record<ActorType, string> = {
  person: "Person",
  ci: "Automation",
  agent: "AI agent",
};

/** "Priya" → "P", "Marco Rossi" → "MR". */
function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
}

export function ActorAvatar({
  actor,
  size = "sm",
  className,
}: {
  actor: Actor;
  size?: "sm" | "default" | "lg";
  className?: string;
}) {
  const Icon = typeIcon[actor.type];
  return (
    <Avatar
      size={size}
      className={className}
      title={actor.type === "person" ? actor.name : `${actor.name} · ${typeLabel[actor.type]}`}
      aria-hidden // the name is always written next to it
    >
      {actor.image && <AvatarImage src={actor.image} alt="" />}
      <AvatarFallback>{Icon ? <Icon className="size-3.5" /> : initials(actor.name)}</AvatarFallback>
      {/* With a logo the fallback icon is hidden, so the badge is what says "AI". */}
      {actor.type === "agent" && actor.image && (
        <AvatarBadge>
          <Bot />
        </AvatarBadge>
      )}
    </Avatar>
  );
}
