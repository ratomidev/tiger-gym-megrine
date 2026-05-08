import { prisma } from "@/lib/prisma";

/**
 * Flips any "actif" subscription whose endDate is in the past to "expiré",
 * and invalidates the corresponding adherents (sets isValidated = false).
 *
 * This is intended to be run:
 *  - by the nightly Vercel cron (safety net)
 *  - on demand from GET /api/adherents so the list and the status filter
 *    always reflect reality, even before the midnight cron fires.
 *
 * Returns counts so callers can log / debug.
 */
export async function expireOverdueSubscriptions(now: Date = new Date()) {
  // 1. Flip actif -> expiré for subscriptions whose endDate has passed.
  const expired = await prisma.subscription.updateMany({
    where: {
      status: "actif",
      endDate: { lt: now },
    },
    data: {
      status: "expiré",
    },
  });

  // 2. Invalidate adherents whose subscription is now expired.
  //    We check both status === "expiré" and endDate < now, to cover
  //    rows that may have been set to "expiré" manually in the past.
  let invalidatedCount = 0;
  if (expired.count > 0) {
    const result = await prisma.adherent.updateMany({
      where: {
        isValidated: true,
        subscription: {
          OR: [
            { status: "expiré" },
            { endDate: { lt: now } },
          ],
        },
      },
      data: {
        isValidated: false,
      },
    });
    invalidatedCount = result.count;
  }

  return {
    expiredCount: expired.count,
    invalidatedCount,
  };
}
