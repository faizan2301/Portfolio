"use client";

import { useEffect } from "react";

export default function InviteRouteChrome() {
  useEffect(() => {
    document.body.classList.add("invite-route");

    const applyTheme = () => {
      const theme =
        document.querySelector("[data-invite-theme]")?.getAttribute("data-invite-theme") ??
        "midnight";
      document.body.classList.toggle("invite-route-ivory", theme === "ivory");
      document.body.classList.toggle("invite-route-lantern", theme === "lantern");
    };

    applyTheme();
    const observer = new MutationObserver(applyTheme);
    observer.observe(document.documentElement, {
      subtree: true,
      attributes: true,
      attributeFilter: ["data-invite-theme"],
    });

    return () => {
      observer.disconnect();
      document.body.classList.remove("invite-route", "invite-route-ivory", "invite-route-lantern");
    };
  }, []);

  return null;
}
