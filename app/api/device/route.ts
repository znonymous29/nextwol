import { getDeviceConfig, saveDeviceConfig } from "@/lib/config";
import { NextRequest, NextResponse } from "next/server";
import { formatMacAddress, getRandomID } from "@/lib/utils";
import { Device } from "@/lib/types";

export async function GET(req: Request) {
  const devices = getDeviceConfig();
  return NextResponse.json(devices);
}

export async function POST(req: Request) {
  const body = await req.json();
  const devices = getDeviceConfig();

  if (devices.some((d) => d.name === body.name)) {
    return new NextResponse("duplicate device name", { status: 403 });
  }

  body.mac = formatMacAddress(body.mac);
  const newDevices = devices.concat(body);

  try {
    saveDeviceConfig({ devices: newDevices });
  } catch (e) {
    return new NextResponse("device config save error", { status: 403 });
  }
  return NextResponse.json(newDevices);
}

export async function PUT(req: Request) {
  const body = await req.json();
  const devices = getDeviceConfig();
  const newDevices = devices.map((device: Device) => {
    if (device.name === body.name) {
      return {
        ...device,
        ...body,
      };
    }
    return device;
  });
  try {
    saveDeviceConfig({ devices: newDevices });
  } catch (e) {
    return new NextResponse("device config update error", { status: 403 });
  }
  return NextResponse.json(newDevices);
}

export async function DELETE(req: Request) {
  const body = await req.json();

  const devices = getDeviceConfig();

  const newDevices = devices.filter(
    (device: Device) => device.name !== body.name,
  );

  try {
    saveDeviceConfig({ devices: newDevices });
  } catch (e) {
    return new NextResponse("device config delete error", { status: 403 });
  }
  return NextResponse.json(newDevices);
}
