"use client";

import { useEffect, useState } from "react";

function configuredAuthHost(): string | null {
  const authDomain = process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN?.trim();
  if (!authDomain || authDomain.includes("firebaseapp.com") || authDomain.includes("web.app")) {
    return null;
  }
  return authDomain;
}

export function GoogleSignInDomainHint() {
  const [host, setHost] = useState<string | null>(null);

  useEffect(() => {
    const runtimeHost = window.location.hostname;

    if (runtimeHost && runtimeHost !== "localhost" && runtimeHost !== "127.0.0.1") {
      setHost(runtimeHost);
      return;
    }

    setHost(configuredAuthHost());
  }, []);

  if (!host) {
    return null;
  }

  return (
    <p className="mt-3 text-center text-xs text-text-muted">
      Google sign-in for{" "}
      <span className="font-medium text-text-secondary">{host}</span>
    </p>
  );
}
