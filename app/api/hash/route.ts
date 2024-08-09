import { CONF_DIR, checkAndCopyConfig, getRawDeviceConfig } from "@/lib/config";
import { BinaryLike, createHash } from "crypto";
import { NextResponse } from "next/server";
import { join } from "path";

function hash(buffer: BinaryLike) {
  const hashSum = createHash("sha256");
  hashSum.update(buffer);
  return hashSum.digest("hex");
}

export async function GET() {
  const rawFileContents = getRawDeviceConfig();
  const hashValue = hash(rawFileContents);
  return NextResponse.json({ hash: hashValue });
}
