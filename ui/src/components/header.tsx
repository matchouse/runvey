import { CirclePlus, LayoutDashboard, Plus, Server, UserRound } from "lucide-react";
import { Button } from "./ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { useNavigate } from "@tanstack/react-router";

export default function AppHeader(props: {
  title?: string;
  createNew?: boolean;
  left?: React.ReactNode;
  right?: React.ReactNode;
}) {
  const navigate = useNavigate();
  return (
    // With a title the side columns stay equal so it's centred; without one the
    // left side (breadcrumb) takes all the room the actions don't need.
    <div
      className={
        props.title
          ? "grid flex-1 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2"
          : "grid flex-1 grid-cols-[minmax(0,1fr)_auto] items-center gap-2"
      }
    >
      <div className="min-w-0">{props.left}</div>
      {props.title && <h1 className="hidden truncate text-sm md:block">{props.title}</h1>}
      <div className="min-w-0 justify-self-end">
        {props.createNew ? (
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button variant="ghost" aria-label="Create new">
                  <Plus /> <span className="hidden sm:inline">Create new</span>
                </Button>
              }
            />
            <DropdownMenuContent className={"min-w-44"}>
              <DropdownMenuItem
                onClick={() => {
                  navigate({ to: "/new" });
                }}
                className={"p-2"}
              >
                <LayoutDashboard />
                Project
              </DropdownMenuItem>
              <DropdownMenuItem className={"p-2"}>
                <CirclePlus />
                Resource
              </DropdownMenuItem>
              <DropdownMenuItem className={"p-2"}>
                <Server />
                Server
              </DropdownMenuItem>
              <DropdownMenuItem className={"p-2"}>
                <UserRound />
                Team member
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          props.right
        )}
      </div>
    </div>
  );
}
