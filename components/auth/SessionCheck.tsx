"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export function SessionCheck() {
  const pathname = usePathname();

  useEffect(() => {
    const controller = new AbortController();
    async function checkSession() {
      if (document.hidden) return;
      try {
        const response = await fetch("/api/auth/check-session", {
          cache: "no-store",
          signal: controller.signal,
        });
        if (response.status === 401 && !controller.signal.aborted) {
          window.location.replace("/auth/login?expired=true");
        }
      } catch {
        // Retry on the next check if the connection is interrupted.
      }
    }
    checkSession();
    const interval = window.setInterval(checkSession, 30000);
    document.addEventListener("visibilitychange", checkSession);
    return () => {
      controller.abort();
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", checkSession);
    };
  }, [pathname]);

  return null;
}
