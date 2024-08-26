import { cn } from "@/lib/utils";
import { Icons } from "./icons";

export function DeviceEmpty({
  className,
  title,
  desc,
}: {
  className?: string;
  title: string;
  desc?: string;
}) {
  return (
    <div
      className={cn(
        className,
        "mx-auto flex w-full max-w-md flex-col items-center justify-center px-4",
      )}
    >
      <Icons.empty className="h-24 w-24 text-gray-700 dark:text-gray-700" />
      <h1 className="mt-3 text-lg text-gray-800 dark:text-neutral-100">
        {title}
      </h1>
      <p className="mt-1 text-gray-600 dark:text-neutral-300">{desc}</p>
    </div>
  );
}
