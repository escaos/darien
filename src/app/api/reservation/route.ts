import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { response } = await requireAuth(request);
  if (response) return response;

  const url = new URL(request.url);
  const page = Number(url.searchParams.get("page") ?? "1");
  const pageSize = Number(url.searchParams.get("pageSize") ?? "6");
  const safePage = Number.isFinite(page) && page > 0 ? page : 1;
  const safePageSize = Number.isFinite(pageSize) && pageSize > 0 ? pageSize : 6;

  const [total, reservations] = await Promise.all([
    prisma.reservation.count(),
    prisma.reservation.findMany({
      orderBy: { startTime: "desc" },
      skip: (safePage - 1) * safePageSize,
      take: safePageSize,
      include: { space: true },
    }),
  ]);

  const payload = {
    data: reservations.map((reservation) => ({
      id: reservation.id,
      spaceId: reservation.spaceId,
      spaceName: reservation.space?.number ?? undefined,
      userName: reservation.emailClient?.split("@")[0] ?? reservation.emailClient ?? "Guest",
      userEmail: reservation.emailClient ?? undefined,
      startTime: reservation.startTime.toISOString(),
      endTime: reservation.endTime.toISOString(),
      status: "confirmed",
    })),
    total,
    page: safePage,
    pageSize: safePageSize,
  };

  return NextResponse.json(payload, { status: 200 });
}

export async function POST(request: Request) {
  const { response } = await requireAuth(request);
  if (response) return response;

  const body = (await request.json()) as {
    spaceId?: string;
    userName?: string;
    userEmail?: string;
    startTime?: string;
    endTime?: string;
    notes?: string;
  };

  if (!body.spaceId || !body.startTime || !body.endTime) {
    return NextResponse.json(
      { message: "api.error.generic", messageId: "api.error.generic" },
      { status: 400 },
    );
  }

  const space = await prisma.space.findUnique({ where: { id: body.spaceId } });
  if (!space) {
    return NextResponse.json(
      { message: "api.error.remote", messageId: "api.error.remote" },
      { status: 404 },
    );
  }

  const reservation = await prisma.reservation.create({
    data: {
      spaceId: body.spaceId,
      placeId: space.placeId,
      emailClient: body.userEmail ?? body.userName ?? "guest@example.com",
      startTime: new Date(body.startTime),
      endTime: new Date(body.endTime),
    },
    include: { space: true },
  });

  return NextResponse.json(
    {
      id: reservation.id,
      spaceId: reservation.spaceId,
      spaceName: reservation.space?.number ?? undefined,
      userName: reservation.emailClient?.split("@")[0] ?? reservation.emailClient ?? "Guest",
      userEmail: reservation.emailClient ?? undefined,
      startTime: reservation.startTime.toISOString(),
      endTime: reservation.endTime.toISOString(),
      status: "confirmed",
    },
    { status: 201 },
  );
}
