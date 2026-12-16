import { cn } from "@/lib/utils";
export default function Brand({
  compact = false,
  className = "",
}: {
  compact?: boolean;
  className?: string;
}) {
  return (
    <span className={cn("brand", className)}>
      <img src="/icon.svg?v=4" alt="" width={27} height={27} className="shrink-0" />
      {!compact && (
        <span>AILetterGen</span>
      )}
    </span>
  );
}
