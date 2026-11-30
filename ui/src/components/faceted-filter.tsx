import type * as React from "react";
import { PlusCircle } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { Separator } from "@/components/ui/separator";

export type FacetOption<T extends string> = {
  value: T;
  label: string;
  icon?: React.ReactNode;
  count?: number;
};

// Multi-select filter: a dashed button that opens a searchable checklist.
export function FacetedFilter<T extends string>({
  title,
  options,
  selected,
  onChange,
}: {
  title: string;
  options: FacetOption<T>[];
  selected: T[];
  onChange: (next: T[]) => void;
}) {
  const toggle = (value: T) =>
    onChange(selected.includes(value) ? selected.filter((v) => v !== value) : [...selected, value]);

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button variant="outline" className="border-dashed">
            <PlusCircle />
            {title}
            {selected.length > 0 && (
              <>
                <Separator orientation="vertical" className="mx-0.5" />
                {selected.length > 2 ? (
                  <Badge variant="secondary" className="rounded-sm px-1 font-normal">
                    {selected.length} selected
                  </Badge>
                ) : (
                  options
                    .filter((o) => selected.includes(o.value))
                    .map((o) => (
                      <Badge
                        key={o.value}
                        variant="secondary"
                        className="rounded-sm px-1 font-normal"
                      >
                        {o.label}
                      </Badge>
                    ))
                )}
              </>
            )}
          </Button>
        }
      />
      <PopoverContent align="start" className="w-52 p-0">
        <Command>
          <CommandInput placeholder={title} />
          <CommandList>
            <CommandEmpty>No results.</CommandEmpty>
            <CommandGroup>
              {options.map((o) => (
                <CommandItem
                  key={o.value}
                  value={o.label}
                  data-checked={selected.includes(o.value)}
                  onSelect={() => toggle(o.value)}
                >
                  {o.icon}
                  <span>{o.label}</span>
                  {o.count !== undefined && (
                    <span className="ml-auto font-mono text-xs text-muted-foreground">
                      {o.count}
                    </span>
                  )}
                </CommandItem>
              ))}
            </CommandGroup>
            {selected.length > 0 && (
              <>
                <CommandSeparator />
                <CommandGroup>
                  <CommandItem onSelect={() => onChange([])} className="justify-center">
                    Clear filter
                  </CommandItem>
                </CommandGroup>
              </>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
