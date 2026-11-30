import { Link, useParams } from "@tanstack/react-router";
import { SearchX } from "lucide-react";
import type { ReactElement } from "react";

import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

type NotFoundProps = {
  title: string;
  description?: string;
  /** Back-link element, e.g. `<Link to="/$team" params={{ team }} />` — kept as an element so routes stay type-checked. */
  link?: ReactElement;
  linkLabel?: string;
};

export function NotFound({ title, description, link, linkLabel }: NotFoundProps) {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <SearchX />
        </EmptyMedia>
        <EmptyTitle>{title}</EmptyTitle>
        {description && <EmptyDescription>{description}</EmptyDescription>}
      </EmptyHeader>
      {link && (
        <EmptyContent>
          <Button variant="outline" nativeButton={false} render={link}>
            {linkLabel}
          </Button>
        </EmptyContent>
      )}
    </Empty>
  );
}

export function ProjectNotFound() {
  const { team = "" } = useParams({ strict: false });
  return (
    <NotFound
      title="Project not found"
      description="It may have been renamed or deleted."
      link={<Link to="/$team" params={{ team }} />}
      linkLabel="All projects"
    />
  );
}

export function ServiceNotFound() {
  const { team = "", project = "" } = useParams({ strict: false });
  return (
    <NotFound
      title="Service not found"
      description="It may have been renamed or removed from this project."
      link={<Link to="/$team/$project/services" params={{ team, project }} />}
      linkLabel="All services"
    />
  );
}
