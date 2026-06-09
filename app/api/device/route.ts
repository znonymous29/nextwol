"use server";

import { getDeviceConfig, saveDeviceConfig } from "@/lib/config";
import { NextResponse } from "next/server";
import { formatMacAddress } from "@/lib/utils";
import { Device } from "@/lib/types";
import { getTranslations } from "next-intl/server";

export async function GET(req: Request) {
  const devices = getDeviceConfig();
  return NextResponse.json(devices);
}

export async function POST(req: Request) {
  const t = await getTranslations("Api");

  const body = await req.json();
  const devices = getDeviceConfig();

  if (devices.some((d) => d.name === body.name)) {
    return NextResponse.json(
      { error: t("device.createDuplicateError") },
      {
        status: 400,
      },
    );
  }

  body.mac = formatMacAddress(body.mac);

  // 检查MAC地址是否已存在
  if (devices.some((d) => d.mac === body.mac)) {
    return NextResponse.json(
      { error: t("device.createDuplicateMacError") },
      {
        status: 400,
      },
    );
  }

  const newDevices = devices.concat(body);

  try {
    saveDeviceConfig({ devices: newDevices });
  } catch (e) {
    return NextResponse.json(
      { error: t("device.createError") },
      { status: 403 },
    );
  }
  return NextResponse.json(newDevices);
}

export async function PUT(req: Request) {
  const t = await getTranslations("Api");

  const body = await req.json();
  const devices = getDeviceConfig();
  const newDevices = devices.map((device: Device) => {
    if (device.name === body.name) {
      return {
        ...device,
        ...body,
        mac: formatMacAddress(body.mac),
      };
    }
    return device;
  });
  try {
    saveDeviceConfig({ devices: newDevices });
  } catch (e) {
    return NextResponse.json(
      { error: t("device.updateError") },
      { status: 403 },
    );
  }
  return NextResponse.json(newDevices);
}

export async function DELETE(req: Request) {
  const t = await getTranslations("Api");

  const body = await req.json();

  const devices = getDeviceConfig();

  const newDevices = devices.filter(
    (device: Device) => device.name !== body.name,
  );

  try {
    saveDeviceConfig({ devices: newDevices });
  } catch (e) {
    return NextResponse.json(
      { error: t("device.deleteError") },
      { status: 403 },
    );
  }
  return NextResponse.json(newDevices);
}
