"use client";

import { useEffect } from "react";

export function TeamPwaRegister() {
  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker
      .register("/team-sw.js", { scope: "/team" })
      .catch(() => {
        // Ignore service worker registration errors in unsupported/dev contexts
      });
  }, []);

  return null;
}
