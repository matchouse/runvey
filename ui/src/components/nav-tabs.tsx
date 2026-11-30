import { createLink } from "@tanstack/react-router";
import { cn } from "cn";

/**
 * Route navigation that looks like `<TabsList variant="line">` but is a <nav> of
 * links: each item changes the URL, so it gets aria-current="page" instead of
 * tab/tabpanel ARIA. Classes mirror components/ui/tabs.tsx (line variant); keep
 * them in sync if that file is regenerated.
 */
export function NavTabs({ className, children, ...props }: React.ComponentProps<"nav">) {
  return (
    <nav data-slot="nav-tabs" className={className} {...props}>
      <ul className="inline-flex h-8 w-fit items-center gap-1 p-0.75 text-muted-foreground">
        {children}
      </ul>
    </nav>
  );
}

function NavTabAnchor({ className, ...props }: React.ComponentProps<"a">) {
  return (
    <li className="flex h-full">
      <a
        data-slot="nav-tab"
        className={cn(
          "relative inline-flex h-[calc(100%-1px)] items-center justify-center gap-1.5 rounded-md border border-transparent px-1.5 py-0.5 text-sm font-medium whitespace-nowrap text-foreground/60 transition-all hover:text-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-1 focus-visible:outline-ring dark:text-muted-foreground dark:hover:text-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
          "aria-[current=page]:text-foreground dark:aria-[current=page]:text-foreground",
          "after:absolute after:inset-x-0 after:-bottom-1.25 after:h-0.5 after:bg-foreground after:opacity-0 after:transition-opacity aria-[current=page]:after:opacity-100",
          className,
        )}
        {...props}
      />
    </li>
  );
}

/** A type-safe TanStack Router link styled as a line tab. Renders its own <li>. */
// createLink returns a component, but the rule can't tell.
// oxlint-disable-next-line react/only-export-components
export const NavTab = createLink(NavTabAnchor);
