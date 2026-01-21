import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

type Params = {
  params: { id: string };
};

export async function GET(request: Request, { params }: Params) {
  const { response } = await requireAuth(request);
  if (response) return response;

  const space = await prisma.space.findUnique({
    where: { id: params.id },
    include: { place: true },
  });
  if (!space) {
    return NextResponse.json(
      { message: "api.error.remote", messageId: "api.error.remote" },
      { status: 404 },
    );
  }

  const now = new Date();
  const active = await prisma.reservation.findFirst({
    where: {
      spaceId: space.id,
      startTime: { lte: now },
      endTime: { gte: now },
    },
    select: { id: true },
  });

  const payload = {
    id: space.id,
    name: space.number,
    description: space.description ?? undefined,
    capacity: space.capacity ?? undefined,
    location: space.place?.location ?? undefined,
    amenities: [],
    available: !active,
    status: active ? "occupied" : "available",
  };

  return NextResponse.json(payload, { status: 200 });
}
