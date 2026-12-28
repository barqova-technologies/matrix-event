import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "mx_gate";
const MAX_AGE = 60 * 60 * 14;

function expectedToken(): string | null {
  const passcode = process.env.GATE_PASSCODE;
  if (!passcode) return null;
  return createHash("sha256").update(`${passcode}:matrix-gate-v1`).digest("hex");
}

export function isGateConfigured(): boolean {
  return Boolean(process.env.GATE_PASSCODE);
}

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

export async function isGateUnlocked(): Promise<boolean> {
  const token = expectedToken();
  if (!token) return false;

  const value = (await cookies()).get(COOKIE)?.value;
  return Boolean(value && safeEqual(value, token));
}

export async function unlockGate(passcode: string): Promise<boolean> {
  const token = expectedToken();
  if (!token) return false;

  const candidate = createHash("sha256")
    .update(`${passcode.trim()}:matrix-gate-v1`)
    .digest("hex");

  if (!safeEqual(candidate, token)) return false;

  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
  return true;
}

export async function lockGate(): Promise<void> {
  (await cookies()).delete(COOKIE);
}
