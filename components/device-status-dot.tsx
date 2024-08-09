import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";

export function DeviceStatusDot({
  className,
  isOnline = false,
}: {
  className?: string;
  isOnline?: boolean;
}) {
  const t = useTranslations("HomePage");

  return (
    <div className="flex items-center">
      <span className={cn(className, "relative flex h-2 w-2 self-start")}>
        <span
          className={cn(
            isOnline ? "bg-green-400" : "bg-red-500",
            "absolute inline-flex h-full w-full animate-ping rounded-full opacity-75",
          )}
        ></span>
        <span
          className={cn(
            isOnline ? "bg-green-400" : "bg-red-500",
            "relative inline-flex h-2 w-2 rounded-full",
          )}
        ></span>
      </span>
      <span
        className={cn(
          isOnline ? "text-green-400/90" : "text-red-500/90",
          "ml-2 text-base",
        )}
      >
        {isOnline ? t("device.online") : t("device.offline")}
      </span>
    </div>
  );
}
