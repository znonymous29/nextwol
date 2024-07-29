import { Device } from "@/lib/types";
import { DeviceCard } from "./device-card";

const deivceList = [
  {
    id: "3434343",
    name: "Device 1",
    mac: "00:00:00:00:00:00",
    description: "This is a device",
    ip: "192.168.0.1",
    isOnline: false,
  },
  {
    id: "xcvcx",
    name: "Device 2",
    mac: "11:22:33:44:55:66",
    description: "This is a device2",
    ip: "192.168.0.11",
    isOnline: true,
  },
  {
    id: "werwe",
    name: "Device 3",
    mac: "11:22:33:44:55:66",
    ip: "192.168.0.11",
    isOnline: false,
  },
];

export function DeviceList({ devices }: { devices: Device[] }) {
  console.log("in devices:", devices);
  return (
    <div className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8 lg:grid-cols-3 xl:grid-cols-3">
      {devices.map((device) => (
        <DeviceCard key={device.id} device={device} />
      ))}
    </div>
  );
}
