import "server-only";
import { createHash } from "node:crypto";
import { cookies, headers } from "next/headers";
import { NextResponse } from "next/server";
import prisma from "./prisma";
export const SESSION_COOKIE = "pln-session";
export function tokenHash(token: string) { return createHash("sha256").update(token).digest("hex"); }
export async function currentUser() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const session = await prisma.userSession.findUnique({ where: { token: tokenHash(token) }, include: { user: { select: { id:true, username:true, nama:true, role:true, active:true } } } });
  if (!session || session.expiresAt <= new Date() || !session.user.active) return null;
  return session.user;
}
export async function authorizeApi(write = false, adminOnly = false) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Silakan login terlebih dahulu." }, { status: 401 });
  if ((write || adminOnly) && user.role !== "admin") return NextResponse.json({ error: "Akses ini hanya untuk admin." }, { status: 403 });
  if (write && !(await sameOrigin())) return NextResponse.json({ error: "Permintaan tidak valid." }, { status: 403 });
  return null;
}
export async function sameOrigin() {
  const h = await headers();
  const origin = h.get("origin");
  if (!origin) return false;
  try { return new URL(origin).host === h.get("host"); } catch { return false; }
}
