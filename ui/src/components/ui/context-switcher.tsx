import * as React from "react";
import { Plus } from "lucide-react";
import { cn } from "cn";

import { Badge } from "@/components/ui/badge";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export type ContextSwitcherItem = {
  id: string;
  name: string;
  /** Leading visual: avatar, framework icon, etc. */
  icon?: React.ReactNode;
  /** Short label shown after the name, e.g. a plan like "Hobby". */
  badge?: string;
  /** Extra search terms besides the name. */
  keywords?: string[];
};

export type ContextSwitcherCreateAction = {
  label: string;
  description?: string;
  icon?: React.ReactNode;
  onSelect: () => void;
};

type ContextSwitcherProps = {
  items: ContextSwitcherItem[];
  selectedId?: string;
  onSelect: (id: string) => void;
  /** Element that opens the switcher (passed to Base UI's `render`). */
  trigger: React.ReactElement;
  searchPlaceholder?: string;
  /** Shown when a search matches nothing. */
  noResultsMessage?: React.ReactNode;
  /** Shown under the list while the search is empty (e.g. onboarding hint). */
  emptyState?: React.ReactNode;
  createAction?: ContextSwitcherCreateAction;
  align?: React.ComponentProps<typeof PopoverContent>["align"];
  className?: string;
};

function filterByKeywords(_value: string, search: string, keywords?: string[]) {
  const query = search.trim().toLowerCase();
  if (!query) return 1;
  return keywords?.some((k) => k.toLowerCase().includes(query)) ? 1 : 0;
}

function ContextSwitcher({
  items,
  selectedId,
  onSelect,
  trigger,
  searchPlaceholder = "Search…",
  noResultsMessage = "No results found.",
  emptyState,
  createAction,
  align = "start",
  className,
}: ContextSwitcherProps) {
  const [open, setOpen] = React.useState(false);
  const [search, setSearch] = React.useState("");
  const inputRef = React.useRef<HTMLInputElement>(null);

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (!next) setSearch("");
  }

  function select(callback: () => void) {
    callback();
    handleOpenChange(false);
  }

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger render={trigger} />
      <PopoverContent
        data-slot="context-switcher"
        align={align}
        initialFocus={inputRef}
        className={cn("w-80 gap-0 p-0", className)}
      >
        <Command className="p-0" filter={filterByKeywords}>
          <CommandInput
            ref={inputRef}
            value={search}
            onValueChange={setSearch}
            placeholder={searchPlaceholder}
            className="border-none outline-none"
          />
          <CommandList>
            <CommandEmpty>{noResultsMessage}</CommandEmpty>
            <CommandGroup>
              {items.map((item) => (
                <CommandItem
                  key={item.id}
                  // id keeps values unique; search runs on keywords via `filter`
                  value={item.id}
                  keywords={[item.name, ...(item.keywords ?? [])]}
                  data-checked={item.id === selectedId}
                  onSelect={() => select(() => onSelect(item.id))}
                >
                  {item.icon}
                  <span className="truncate">{item.name}</span>
                  {item.badge && (
                    <Badge variant="outline" className="shrink-0">
                      {item.badge}
                    </Badge>
                  )}
                </CommandItem>
              ))}
            </CommandGroup>

            {emptyState && !search && (
              <div
                data-slot="context-switcher-empty-state"
                className="flex flex-col items-center gap-3 px-6 py-8 text-center text-sm text-muted-foreground"
              >
                {emptyState}
              </div>
            )}
          </CommandList>

          {createAction && (
            <>
              <CommandSeparator />
              <CommandGroup>
                <CommandItem
                  forceMount
                  value="__context-switcher-create__"
                  onSelect={() => select(createAction.onSelect)}
                  className="py-2"
                >
                  {createAction.icon ?? <Plus />}
                  <div className="grid min-w-0 flex-1 leading-tight">
                    <span className="truncate font-medium">{createAction.label}</span>
                    {createAction.description && (
                      <span className="truncate text-xs text-muted-foreground">
                        {createAction.description}
                      </span>
                    )}
                  </div>
                </CommandItem>
              </CommandGroup>
            </>
          )}
        </Command>
      </PopoverContent>
    </Popover>
  );
}

export { ContextSwitcher };
