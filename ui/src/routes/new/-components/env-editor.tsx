import { Minus, Plus } from "lucide-react";
import type { ClipboardEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { newEnvVar, parseDotenv, type EnvVar } from "./env-vars";

export function EnvEditor({ vars, onChange }: { vars: EnvVar[]; onChange: (v: EnvVar[]) => void }) {
  const update = (id: number, patch: Partial<EnvVar>) =>
    onChange(vars.map((v) => (v.id === id ? { ...v, ...patch } : v)));

  const remove = (id: number) => {
    const rest = vars.filter((v) => v.id !== id);
    onChange(rest.length ? rest : [newEnvVar()]);
  };

  // Pasting several lines into a key field replaces that row with the parsed variables.
  const onPaste = (id: number, e: ClipboardEvent<HTMLInputElement>) => {
    const text = e.clipboardData.getData("text");
    if (!text.includes("\n") && !text.includes("=")) return;
    const parsed = parseDotenv(text);
    if (!parsed.length) return;
    e.preventDefault();
    const i = vars.findIndex((v) => v.id === id);
    const keep = vars.filter((v) => v.id !== id || v.key || v.value);
    const at = vars.at(i)?.key || vars.at(i)?.value ? i + 1 : i;
    onChange([...keep.slice(0, at), ...parsed, ...keep.slice(at)]);
  };

  return (
    <div className="space-y-2">
      {vars.map((v) => (
        <div key={v.id} className="flex gap-2">
          <Input
            aria-label="Key"
            placeholder="EXAMPLE_NAME"
            value={v.key}
            onChange={(e) => update(v.id, { key: e.target.value })}
            onPaste={(e) => onPaste(v.id, e)}
            className="font-mono"
            autoComplete="off"
            spellCheck={false}
          />
          <Input
            aria-label="Value"
            placeholder="value"
            value={v.value}
            onChange={(e) => update(v.id, { value: e.target.value })}
            className="font-mono"
            autoComplete="off"
            spellCheck={false}
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Remove variable"
            onClick={() => remove(v.id)}
          >
            <Minus />
          </Button>
        </div>
      ))}
      <div className="flex items-center justify-between gap-4">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onChange([...vars, newEnvVar()])}
        >
          <Plus /> Add more
        </Button>
        <p className="text-xs text-muted-foreground">Tip: paste a .env file into a key field.</p>
      </div>
    </div>
  );
}
