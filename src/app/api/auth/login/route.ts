import { authenticateUser, issueSession } from "@/lib/auth";
import { NextResponse } from "next/server";

type LoginBody = {
  email?: string;
  password?: string;
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as LoginBody;
    if (body.email && body.password) {
      // continue
    } else {
      const missingField = body.email ? "api.error.missing_password" : "api.error.missing_email";
      return NextResponse.json(
        { message: missingField, messageId: missingField },
        { status: 400 },
      );
    }

    const user = await authenticateUser(body.email.toLowerCase(), body.password);
    const token = (await issueSession(user.id)).token;

    const res = NextResponse.json(
      {
        messageId: "api.success.ok",
        token,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
        },
      },
      { status: 200 },
    );
    res.cookies.set("auth_token", token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch (error) {
    return NextResponse.json(
      {
        message: error instanceof Error ? error.message : "api.error.generic",
        messageId: error instanceof Error ? error.message : "api.error.generic",
      },
      { status: 401 },
    );
  }
}
