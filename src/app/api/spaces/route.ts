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

export async function POST(request: Request) {
  const { response } = await requireAuth(request);
  if (response) return response;

  const body = (await request.json()) as {
    name?: string;
    capacity?: number;
    description?: string;
    location?: string;
    placeNumber?: string;
    reference?: string;
  };

  if (!body.name || !body.placeNumber || body.capacity === undefined || body.capacity === null) {
    return NextResponse.json(
      { message: "api.error.generic", messageId: "api.error.generic" },
      { status: 400 },
    );
  }

  const capacity = Number(body.capacity);
  if (!Number.isFinite(capacity) || capacity < 0) {
    return NextResponse.json(
      { message: "api.error.generic", messageId: "api.error.generic" },
      { status: 400 },
    );
  }

  const place = await prisma.place.upsert({
    where: { number: body.placeNumber },
    update: body.location ? { location: body.location } : {},
    create: {
      number: body.placeNumber,
      location: body.location,
    },
  });

  const space = await prisma.space.create({
    data: {
      number: body.name,
      capacity,
      description: body.description,
      reference: body.reference,
      placeId: place.id,
    },
    include: { place: true },
  });

  const payload = {
    id: space.id,
    name: space.number,
    description: space.description ?? undefined,
    capacity: space.capacity ?? undefined,
    location: space.place?.location ?? undefined,
    amenities: [],
    available: true,
    status: "available",
  };

  return NextResponse.json(payload, { status: 201 });
}
