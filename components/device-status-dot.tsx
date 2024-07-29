import { cn } from "@/lib/utils";

export function DeviceStatusDot({
  className,
  isOnline,
}: {
  className?: string;
  isOnline: boolean;
}) {
  return (
    <span className={cn(className, "relative flex h-2 w-2")}>
      <span
        className={cn(
          isOnline ? "bg-green-400" : "bg-red-500",
          "animate-ping absolute inline-flex h-full w-full rounded-full opacity-75"
        )}
      ></span>
      <span
        className={cn(
          isOnline ? "bg-green-400" : "bg-red-500",
          "relative inline-flex rounded-full h-2 w-2"
        )}
      ></span>
    </span>
  );
}
