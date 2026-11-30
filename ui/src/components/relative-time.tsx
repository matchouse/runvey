import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useNow } from "@/hooks/use-now";
import { formatDateTime, formatRelative } from "@/lib/time";

/** "12 min ago", with the exact date and time on hover. */
export function RelativeTime({ iso, className }: { iso: string; className?: string }) {
  const now = useNow();
  return (
    <Tooltip>
      <TooltipTrigger render={<time dateTime={iso} className={className} />}>
        {formatRelative(iso, now)}
      </TooltipTrigger>
      <TooltipContent>{formatDateTime(iso, { style: "full" })}</TooltipContent>
    </Tooltip>
  );
}
