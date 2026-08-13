import { NextResponse } from "next/server";
import { probeHealth } from "@/server/omniroute";

export const dynamic = "force-dynamic";

export async function GET() {
  const health = await probeHealth();
  return NextResponse.json(health);
}
