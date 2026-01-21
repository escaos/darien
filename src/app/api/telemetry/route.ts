import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { response } = await requireAuth(request);
  if (response) return response;

  const tables = await prisma.$queryRaw<Array<{ exists: string | null }>>`
    SELECT to_regclass('public.telemetry')::text as exists
  `;
  if (!tables[0]?.exists) {
    return NextResponse.json([], { status: 200 });
  }

  const rows = await prisma.$queryRaw<Array<Record<string, unknown>>>`
    SELECT * FROM telemetry ORDER BY updated_at DESC LIMIT 50
  `;

  const payload = rows.map((row) => {
    const deviceId = (row.deviceId ?? row.device_id) as string | undefined;
    const spaceId = (row.spaceId ?? row.space_id) as string | undefined;
    const updatedAt = (row.updatedAt ?? row.updated_at) as Date | string | undefined;
    return {
      deviceId: deviceId ?? "unknown",
      spaceId: spaceId ?? undefined,
      occupancy: row.occupancy as number | undefined,
      temperature: row.temperature as number | undefined,
      humidity: row.humidity as number | undefined,
      battery: row.battery as number | undefined,
      status: row.status as string | undefined,
      updatedAt: updatedAt ? new Date(updatedAt).toISOString() : undefined,
    };
  });

  return NextResponse.json(payload, { status: 200 });
}
