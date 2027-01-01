import { NextResponse } from "next/server";
import { checkAccess, clearSessionCookie } from "@/lib/auth/service";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  if (request.headers.get("X-Confirm-Logout") !== "all") {
    return NextResponse.json({ error: "Confirmation required" }, { status: 400 });
  }
  const denied = await checkAccess(true);
  if (denied) return denied;

  // Advance every stamp atomically, even for two requests in one millisecond.
  await prisma.$executeRaw`
    UPDATE "User" SET "updatedAt" = GREATEST(
      "updatedAt" + INTERVAL '1 millisecond', CURRENT_TIMESTAMP AT TIME ZONE 'UTC'
    )
  `;
  await clearSessionCookie();
  return new NextResponse(null, { status: 204 });
}
