import { sendWolPacket } from "@/lib/wol";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const macAddress = searchParams.get("macAddress");
    const port = searchParams.get("port")
      ? parseInt(searchParams.get("port")!)
      : 9;

    if (!macAddress) {
      return NextResponse.json({ error: "MAC地址是必需的" }, { status: 400 });
    }

    const success = await sendWolPacket(macAddress, port, 3);

    if (success) {
      return NextResponse.json({
        success: true,
        message: "WOL包发送成功",
      });
    } else {
      return NextResponse.json(
        {
          success: false,
          message: "WOL包发送失败，请检查网络连接和MAC地址",
        },
        { status: 500 },
      );
    }
  } catch (error: any) {
    console.error("唤醒设备API错误:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || "未知错误",
      },
      { status: 500 },
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const mac = body.mac;
    const port = body.port || 9;

    if (!mac) {
      return NextResponse.json({ error: "MAC地址是必需的" }, { status: 400 });
    }

    const success = await sendWolPacket(mac, port, 3);

    if (success) {
      return NextResponse.json({
        success: true,
        message: "WOL包发送成功",
      });
    } else {
      return NextResponse.json(
        {
          success: false,
          message: "WOL包发送失败，请检查网络连接和MAC地址",
        },
        { status: 500 },
      );
    }
  } catch (error: any) {
    console.error("唤醒设备API错误:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || "未知错误",
      },
      { status: 500 },
    );
  }
}
