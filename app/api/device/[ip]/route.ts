import { checkDeviceIsAwake } from "@/lib/wol";
import { NextResponse } from "next/server";

export async function GET(
  request: Request,
  { params }: { params: { ip: string } },
) {
  const ip = params.ip!;
  const res = await checkDeviceIsAwake(ip);
  return NextResponse.json(res);
}
