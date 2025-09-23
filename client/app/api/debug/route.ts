import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({ sector: process.env.SECTOR });
}
