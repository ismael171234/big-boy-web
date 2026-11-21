
import { cookies } from "next/headers";
import crypto from "crypto";

export type StaffRole = "kitchen" | "admin";

const COOKIE_NAME = "staff_session";
const MAX_AGE_SECONDS = 60 * 60 * 12;

function sign(value: string) {
  const secret = process.env.STAFF_SESSION_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error("STAFF_SESSION_SECRET no configurado correctamente.");
  }

  return crypto
    .createHmac("sha256", secret)
    .update(value)
    .digest("hex");
}

function safeEqual(a: string, b: string) {
  const first = Buffer.from(a);
  const second = Buffer.from(b);

  return (
    first.length === second.length &&
    crypto.timingSafeEqual(first, second)
  );
}

function createStaffToken(role: StaffRole) {
  const expires = Date.now() + MAX_AGE_SECONDS * 1000;
  const payload = `${role}.${expires}`;
  const signature = sign(payload);

  return `${payload}.${signature}`;
}

export async function setStaffCookie(role: StaffRole) {
  const store = await cookies();

  store.set(COOKIE_NAME, createStaffToken(role), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  });
}

export async function clearStaffCookie() {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

export async function getStaffRole(): Promise<StaffRole | null> {
  const store = await cookies();
  const raw = store.get(COOKIE_NAME)?.value;

  if (!raw) return null;

  const parts = raw.split(".");

  if (parts.length !== 3) return null;

  const [role, expiresStr, signature] = parts;

  if (role !== "kitchen" && role !== "admin") {
    return null;
  }

  const expires = Number(expiresStr);

  if (!Number.isFinite(expires) || Date.now() >= expires) {
    return null;
  }

  const payload = `${role}.${expiresStr}`;

  if (!safeEqual(sign(payload), signature)) {
    return null;
  }

  return role;
}

export function verifyCredentials(
  role: StaffRole,
  email: string,
  password: string
) {
  if (role !== "kitchen" && role !== "admin") {
    return false;
  }

  const expectedEmail =
    role === "kitchen"
      ? process.env.KITCHEN_EMAIL
      : process.env.ADMIN_EMAIL;

  const expectedPassword =
    role === "kitchen"
      ? process.env.KITCHEN_PASSWORD
      : process.env.ADMIN_PASSWORD;

  if (!expectedEmail || !expectedPassword) {
    return false;
  }

  return (
    email.trim().toLowerCase() ===
      expectedEmail.trim().toLowerCase() &&
    safeEqual(password, expectedPassword)
  );
}
