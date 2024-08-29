import { arpScan } from "@/lib/arp";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const rawRes = await arpScan();
  const uniqueDevices = new Set();
  const res = rawRes.filter(device => {
    if (device.mac === 'ff:ff:ff:ff:ff:ff') {
      return false;
    }
    const key = `${device.ip}-${device.mac}`;
    if (!uniqueDevices.has(key)) {
      uniqueDevices.add(key);
      return true;
    }
    return false;
  });
  console.log(res);
  return NextResponse.json(res);
}
