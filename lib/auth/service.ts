import { createHmac } from "node:crypto";
import { hash } from "bcryptjs";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { redirect } from "next/navigation";
import { cache } from "react";
import { prisma } from "@/lib/prisma";
import { SESSION_DURATION, sessionSecret, signSession, verifySessionToken } from "./token";

export async function createUser(
  email: string,
  password: string,
  name?: string,
  role: "OWNER" | "STAFF" = "STAFF"
) {
  const hashedPassword = await hash(password, 12);

  return prisma.user.create({
    data: {
      email,
      password: hashedPassword,
      name: name || null,
      role,
    },
    select: {
      id: true,
      email: true,
      name: true,
      phone: true,
      role: true,
      createdAt: true,
      updatedAt: true,
    },
  });
}

type SessionAccount = {
  id: string;
  role: string;
  password: string;
  updatedAt: Date;
};

// Bind sessions to the exact account state seen during login. Including
// the stored hash also catches password changes made outside Prisma.
function sessionStamp(account: SessionAccount) {
  return createHmac("sha256", sessionSecret())
    .update(JSON.stringify(["session-v1", account.id, account.password, account.updatedAt]))
    .digest("base64url");
}

export function createSessionToken(account: SessionAccount) {
  return signSession(account.id, account.role, sessionStamp(account));
}

export const getCurrentUser = cache(async () => {
  const token = (await cookies()).get("session")?.value;
  if (!token) return null;
  const claims = await verifySessionToken(token);
  if (!claims) return null;

  const account = await prisma.user.findUnique({ where: { id: claims.id } });
  if (!account || account.role !== claims.role || sessionStamp(account) !== claims.stamp) {
    return null;
  }
  const { id, email, name, phone, role, createdAt, updatedAt } = account;
  return { id, email, name, phone, role, createdAt, updatedAt };
});

export async function requirePageUser(ownerOnly = false) {
  const user = await getCurrentUser();
  if (!user) redirect("/auth/login?expired=true");
  if (ownerOnly && user.role !== "OWNER") redirect("/list-adherent");
  return user;
}

export async function checkAccess(ownerOnly = false) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Session expired" }, { status: 401 });
  if (ownerOnly && user.role !== "OWNER") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  return null;
}

export async function setSessionCookie(token: string) {
  const cookieStore = await cookies();
  cookieStore.set({
    name: "session",
    value: token,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: SESSION_DURATION,
    path: "/",
  });
}

/**
 * Clear the session cookie
 */
export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete("session");
}
