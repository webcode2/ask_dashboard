const projectId =
  process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "askwhatsappbot-5182e";

/** Firebase Hosting domain that actually serves /__/auth/* */
export const firebaseProjectHost =
  process.env.NEXT_PUBLIC_FIREBASE_PROJECT_HOST ||
  `${projectId}.firebaseapp.com`;

/**
 * Domain used by Firebase Auth (Google popup/redirect).
 * Local dev: falls back to firebaseProjectHost — add "localhost" in Firebase authorized domains.
 * Production: set NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=dashboard.askadonai.com on the host.
 */
export const firebaseAuthDomain =
  process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ||
  (projectId === "askwhatsappbot" ? "dashboard.askadonai.com" : firebaseProjectHost);

/**
 * Firebase web client config — auth only.
 * Firestore, staff data, and media uploads go through adminApi (not the browser SDK).
 */
export const firebasePublicConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: firebaseAuthDomain,
  projectId,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

export function isFirebaseConfigured(): boolean {
  return Boolean(
    firebasePublicConfig.apiKey &&
      firebasePublicConfig.authDomain &&
      firebasePublicConfig.projectId,
  );
}
