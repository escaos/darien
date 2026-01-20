import { forward } from "@/lib/api/proxy";
import { requireAuth } from "@/lib/auth";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { response } = await requireAuth(request);
  if (response) return response;

  const resp = await forward("/telemetry", { method: "GET" });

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
