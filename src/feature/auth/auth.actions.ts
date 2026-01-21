"use server";

import { authenticateUser, createUser, issueSession } from "@/lib/auth";
import { cookies } from "next/headers";

const SESSION_MAX_AGE = 60 * 60 * 24 * 7;

type AuthResult =
  | { ok: true }
  | {
      ok: false;
      message: string;
      messageId?: string;
    };

const toErrorResult = (error: unknown): AuthResult => {
  if (error instanceof Error) {
    return { ok: false, message: error.message, messageId: error.message };
  }
  return { ok: false, message: "api.error.generic", messageId: "api.error.generic" };
};

export async function loginAction(payload: {
  email?: string;
  password?: string;
}): Promise<AuthResult> {
  try {
    if (!payload.email) {
      return {
        ok: false,
        message: "api.error.missing_email",
        messageId: "api.error.missing_email",
      };
    }
    if (!payload.password) {
      return {
        ok: false,
        message: "api.error.missing_password",
        messageId: "api.error.missing_password",
      };
    }

    const user = await authenticateUser(payload.email.toLowerCase(), payload.password);
    const { token } = await issueSession(user.id);
    const cookieStore = await cookies();
    cookieStore.set("auth_token", token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: SESSION_MAX_AGE,
    });
    return { ok: true };
  } catch (error) {
    return toErrorResult(error);
  }
}

export async function signupAction(payload: {
  email?: string;
  password?: string;
}): Promise<AuthResult> {
  try {
    if (!payload.email) {
      return {
        ok: false,
        message: "api.error.missing_email",
        messageId: "api.error.missing_email",
      };
    }
    if (!payload.password) {
      return {
        ok: false,
        message: "api.error.missing_password",
        messageId: "api.error.missing_password",
      };
    }

    const user = await createUser(payload.email.toLowerCase(), payload.password);
    const { token } = await issueSession(user.id);
    const cookieStore = await cookies();
    cookieStore.set("auth_token", token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: SESSION_MAX_AGE,
    });
    return { ok: true };
  } catch (error) {
    return toErrorResult(error);
  }
}
