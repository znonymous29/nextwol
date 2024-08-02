import { Skeleton } from "./ui/skeleton";

export function DeviceSkeleton() {
  return (
    <div className="grid flex-1 grid-cols-1 items-center justify-center gap-3 p-3 sm:px-6 sm:py-0 md:grid-cols-2 md:gap-8 lg:grid-cols-2 xl:grid-cols-3">
      <Skeleton className="flex h-40 w-full rounded-lg shadow-sm md:h-60" />
      <Skeleton className="flex h-40 w-full rounded-lg shadow-sm md:h-60" />
      <Skeleton className="flex h-40 w-full rounded-lg shadow-sm md:h-60" />
    </div>
  );
}
