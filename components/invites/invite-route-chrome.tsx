"use client";

import { useEffect } from "react";

export default function InviteRouteChrome() {
  useEffect(() => {
    document.body.classList.add("invite-route");
    return () => document.body.classList.remove("invite-route");
  }, []);

  return null;
}
