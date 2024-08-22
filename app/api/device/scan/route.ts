import find from "local-devices";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const res = await find();
  console.log(res);
  return NextResponse.json(res);
}
