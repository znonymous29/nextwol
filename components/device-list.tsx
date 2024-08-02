import { Device } from "@/lib/types";
import { DeviceCard } from "./device-card";

export function DeviceList({ devices }: { devices: Device[] }) {
  return (
    <div className="grid flex-1 grid-cols-1 items-center justify-center gap-3 p-3 sm:px-6 sm:py-0 md:grid-cols-2 md:gap-8 lg:grid-cols-2 xl:grid-cols-3">
      {devices.map((device) => (
        <DeviceCard key={device.id} device={device} />
      ))}
    </div>
  );
}
