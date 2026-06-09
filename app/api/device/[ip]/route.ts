import { checkDeviceIsAwake } from "@/lib/wol";
import { NextResponse } from "next/server";
import { isIP } from "net";

export async function GET(
  request: Request,
  { params }: { params: { ip: string } },
) {
  const ip = params.ip!;

  // 验证IP地址格式，防止命令注入
  if (!isIP(ip)) {
    return NextResponse.json(
      { error: "Invalid IP address" },
      { status: 400 },
    );
  }

  const res = await checkDeviceIsAwake(ip);
  return NextResponse.json(res);
}
