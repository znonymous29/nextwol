import { getDeviceConfig, saveDeviceConfig } from "@/lib/config";
import { Device } from "@/lib/types";
import { NextResponse } from "next/server";

export const POST = async (req: Request) => {
  const body = await req.json();
  const { name } = body;
  const devices = getDeviceConfig();

  const device = devices.find((device: Device) => device.name === name);
  if (device) {
    return new NextResponse("device name already exists", { status: 400 });
  }
  0;
  const newDevices = devices.concat(body).map((item) => ({
    ...item,
    id: undefined,
  }));
  try {
    saveDeviceConfig({ devices: newDevices });
  } catch (e) {
    return new NextResponse("device config save error", { status: 403 });
  }
  return NextResponse.json(newDevices);
};
