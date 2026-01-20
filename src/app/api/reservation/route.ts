import { forward } from "@/lib/api/proxy";
import { requireAuth } from "@/lib/auth";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { response } = await requireAuth(request);
  if (response) return response;

  const url = new URL(request.url);
  const backendUrl = `/reservation${url.search ? `?${url.searchParams.toString()}` : ""}`;
  const resp = await forward(backendUrl, { method: "GET" });

  if (!resp.ok) {
    const body = await resp.text();
    return NextResponse.json(
      { message: body || "api.error.remote", messageId: "api.error.remote" },
      { status: resp.status },
    );
  }

  const data = await resp.json();
  return NextResponse.json({ ...data, messageId: "api.success.ok" }, { status: resp.status });
}

export async function POST(request: Request) {
  const { response, userId } = await requireAuth(request);
  if (response) return response;

  const body = await request.json();
  const payload = { ...body, userId };

  const resp = await forward("/reservation", {
    method: "POST",
    body: JSON.stringify(payload),
  });

  if (!resp.ok) {
    const text = await resp.text();
    return NextResponse.json(
      { message: text || "api.error.remote", messageId: "api.error.remote" },
      { status: resp.status },
    );
  }

  const data = await resp.json();
  return NextResponse.json({ ...data, messageId: "api.success.created" }, { status: resp.status });
}
