import { getDeviceConfig } from "@/lib/config";
import { NextRequest, NextResponse } from "next/server";
import { getRandomID } from "@/lib/utils";

export async function GET(req: NextRequest) {
  const response = getDeviceConfig();
  const generatedID = getRandomID();
  const devices = response.map((device) => ({
    ...device,
    id: generatedID(),
  }));
  console.log(devices);
  return NextResponse.json(devices);
}
