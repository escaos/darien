import { createUser, issueSession } from "@/lib/auth";
import { NextResponse } from "next/server";

type SignupBody = {
  email?: string;
  password?: string;
  name?: string;
};

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as SignupBody;
    if (body.email && body.password) {
      // continue
    } else {
      const missingField = body.email ? "api.error.missing_password" : "api.error.missing_email";
      return NextResponse.json(
        { message: missingField, messageId: missingField },
        { status: 400 },
      );
    }

    const user = await createUser(body.email.toLowerCase(), body.password, body.name);
    // Optionally log in right after signup
    const token = (await issueSession(user.id)).token;

    const res = NextResponse.json(
      {
        messageId: "api.success.signup",
        token,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
        },
      },
      { status: 201 },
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
      { status: 400 },
    );
  }
}
