import { sendWolPacket } from "@/lib/wol";

export async function POST(req: Request) {
  const body = await req.json();

  const mac = body.mac;

  sendWolPacket(mac);

  return new Response("OK");
}
