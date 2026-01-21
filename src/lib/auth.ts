import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { getRedis } from "@/lib/redis";
import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { NextResponse } from "next/server";

const JWT_SECRET = process.env.JWT_SECRET ?? "";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

type JwtPayload = {
  sub: string;
  jti: string;
  exp?: number;
  iat?: number;
};

const authError = (messageId = "api.error.unauthorized", status = 401, message?: string) =>
  NextResponse.json({ message: message ?? messageId, messageId }, { status });

export const hashPassword = async (password: string) => bcrypt.hash(password, 10);

export const verifyPassword = async (password: string, hash: string) =>
  bcrypt.compare(password, hash);

const ensureSecret = () => {
  if (!JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured");
  }
  return JWT_SECRET;
};

const getSecretKey = () => new TextEncoder().encode(ensureSecret());

export const signToken = async (userId: string) => {
  const jti =
    typeof globalThis.crypto?.randomUUID === "function"
      ? globalThis.crypto.randomUUID()
      : randomUUID();
  const token = await new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setJti(jti)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecretKey());
  return { token, jti };
};

export const verifyToken = async (token: string): Promise<JwtPayload> => {
  const { payload } = await jwtVerify(token, getSecretKey());
  const typed = payload as JwtPayload;
  if (!typed.sub || !typed.jti) {
    throw new Error("Token inválido");
  }
  return typed;
};

const storeSession = async (jti: string, userId: string) => {
  const redis = getRedis();
  await redis.set(`session:${jti}`, userId, "EX", SESSION_TTL_SECONDS);
};

const sessionExists = async (jti: string) => {
  const redis = getRedis();
  const exists = await redis.exists(`session:${jti}`);
  return Boolean(exists);
};

export const createUser = async (email: string, password: string, name?: string) => {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) throw new Error("api.error.signup_exists");

  const passwordHash = await hashPassword(password);
  return prisma.user.create({
    data: { email, passwordHash, name },
  });
};

export const authenticateUser = async (email: string, password: string) => {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) throw new Error("api.error.login_invalid");
  const ok = await verifyPassword(password, user.passwordHash);
  if (!ok) throw new Error("api.error.login_invalid");
  return user;
};

export const issueSession = async (userId: string) => {
  const { token, jti } = await signToken(userId);
  await storeSession(jti, userId);
  return { token };
};

const getCookieToken = (request: Request) => {
  const cookieHeader = request.headers.get("cookie");
  if (!cookieHeader) return undefined;
  const tokenPair = cookieHeader
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith("auth_token="));
  if (!tokenPair) return undefined;
  return tokenPair.split("=")[1];
};

export const requireAuth = async (request: Request) => {
  const header = request.headers.get("authorization");
  const bearer = header?.toLowerCase().startsWith("bearer ")
    ? header.slice("bearer ".length)
    : undefined;
  const token = bearer ?? getCookieToken(request);
  if (!token) {
    return { response: authError(), userId: null };
  }
  try {
    const payload = await verifyToken(token);
    const exists = await sessionExists(payload.jti);
    if (!exists) {
      return { response: authError("Sesión expirada o inválida"), userId: null };
    }
    return { response: null, userId: payload.sub };
  } catch (error) {
    return {
      response: authError(error instanceof Error ? error.message : "Token inválido"),
      userId: null,
    };
  }
};
