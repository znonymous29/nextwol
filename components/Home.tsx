"use client";

import { useDevice } from "@/hooks/use-device";
import { Search } from "./search";
import { DeviceModal } from "./device-modal";
import { DeviceList } from "./device-list";
import { DeviceSkeleton } from "./device-skeleton";
import { DeviceEmpty } from "./device-empty";

export default function Home() {
  const { data, error, isLoading } = useDevice();
  console.log("out devices:", data);
  return (
    <section className="container grid items-center gap-2 px-1 pb-6 pt-4 md:gap-6 md:px-8 md:py-8">
      <header className="flex h-14 items-center gap-4 border-b px-2 lg:h-[60px] lg:px-6">
        <div className="w-full flex-1">
          <Search />
        </div>
        <DeviceModal type="create" />
      </header>
      {isLoading ? (
        <DeviceSkeleton />
      ) : data && data?.length > 0 ? (
        <DeviceList devices={data} />
      ) : (
        <DeviceEmpty className="mt-20" />
      )}
    </section>
  );
}
