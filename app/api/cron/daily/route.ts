import { NextRequest, NextResponse } from "next/server";
import { expireOverdueSubscriptions } from "@/lib/expireSubscriptions";

/**
 * Nightly cron endpoint.
 *
 * Scheduled by `vercel.json` at `0 0 * * *` (midnight UTC).
 * On Vercel Hobby the scheduler runs once per day with hourly
 * precision (±59 min), which is fine for flipping subscription
 * statuses to "expiré".
 *
 * Authentication: Vercel automatically adds
 *   `Authorization: Bearer ${process.env.CRON_SECRET}`
 * to every cron request when CRON_SECRET is set in the project
 * environment variables. We verify that here.
 *
 * Where to read the output:
 *   Vercel Dashboard → Project → Logs
 *   (filter by Route = /api/cron/daily, or search for "[CRON DAILY]")
 *
 * See: https://vercel.com/docs/cron-jobs/manage-cron-jobs#securing-cron-jobs
 */
export async function GET(request: NextRequest) {
  const startedAt = new Date();
  const tag = "[CRON DAILY]";

  try {
    const authHeader = request.headers.get("authorization");
    const cronSecret = process.env.CRON_SECRET;

    if (!cronSecret) {
      console.error(
        `${tag} ❌ FAILED @ ${startedAt.toISOString()} — CRON_SECRET env var is not set.`
      );
      return NextResponse.json(
        { error: "Server misconfigured: CRON_SECRET is not set" },
        { status: 500 }
      );
    }

    if (authHeader !== `Bearer ${cronSecret}`) {
      console.error(
        `${tag} ❌ FAILED @ ${startedAt.toISOString()} — Unauthorized (bad or missing Authorization header).`
      );
      return NextResponse.json(
        {
          error: "Unauthorized",
          debug: { hasHeader: !!authHeader },
        },
        { status: 401 }
      );
    }

    console.log(`${tag} ▶ START @ ${startedAt.toISOString()}`);

    const { expiredCount, invalidatedCount } =
      await expireOverdueSubscriptions(startedAt);

    const finishedAt = new Date();
    const durationMs = finishedAt.getTime() - startedAt.getTime();

    // Single-line summary that's easy to spot in Vercel Logs.
    console.log(
      `${tag} ✅ SUCCESS @ ${finishedAt.toISOString()} — ` +
        `expired=${expiredCount}, invalidated=${invalidatedCount}, ` +
        `durationMs=${durationMs}`
    );

    return NextResponse.json({
      message: "Daily cron job completed successfully ✅",
      data: {
        startedAt: startedAt.toISOString(),
        finishedAt: finishedAt.toISOString(),
        durationMs,
        expiredSubscriptions: expiredCount,
        inactiveAdherents: invalidatedCount,
        status: "success",
      },
    });
  } catch (error) {
    const failedAt = new Date();
    const message =
      error instanceof Error ? error.message : "Unknown error";

    console.error(
      `${tag} ❌ FAILED @ ${failedAt.toISOString()} — ${message}`
    );
    // Full stack as a second line so it's easy to filter on the summary above.
    if (error instanceof Error && error.stack) {
      console.error(`${tag} stack:\n${error.stack}`);
    }

    return NextResponse.json(
      {
        error: "Daily cron job failed",
        details: message,
        timestamp: failedAt.toISOString(),
      },
      { status: 500 }
    );
  }
}

// Ensure this route is treated as dynamic
export const dynamic = "force-dynamic";
