import { NextResponse } from "next/server";
import { listModels } from "@/server/omniroute";

export const dynamic = "force-dynamic";

export async function GET() {
  const payload = await listModels();
  return NextResponse.json(payload);
}
