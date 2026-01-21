import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { response } = await requireAuth(request);
  if (response) return response;

  const now = new Date();
  const spaces = await prisma.space.findMany({
    include: { place: true },
    orderBy: { createdAt: "desc" },
  });
  const occupied = await prisma.reservation.findMany({
    where: {
      startTime: { lte: now },
      endTime: { gte: now },
    },
    select: { spaceId: true },
  });
  const occupiedIds = new Set(occupied.map((item) => item.spaceId));

  const payload = spaces.map((space) => ({
    id: space.id,
    name: space.number,
    description: space.description ?? undefined,
    capacity: space.capacity ?? undefined,
    location: space.place?.location ?? undefined,
    amenities: [],
    available: !occupiedIds.has(space.id),
    status: occupiedIds.has(space.id) ? "occupied" : "available",
  }));

  return NextResponse.json(payload, { status: 200 });
}
