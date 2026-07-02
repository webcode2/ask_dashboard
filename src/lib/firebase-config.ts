const projectId =
  process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "askwhatsappbot";

/** Firebase Hosting domain that actually serves /__/auth/* */
export const firebaseProjectHost =
  process.env.NEXT_PUBLIC_FIREBASE_PROJECT_HOST ||
  `${projectId}.firebaseapp.com`;

/**
 * Domain used by Firebase Auth (Google popup/redirect).
 *
 * Use the Firebase Hosting domain (…firebaseapp.com), not the dashboard custom domain.
 * The dashboard origin (e.g. dashboard.askadonai.com) goes in Firebase → Authorized domains.
 * Using the custom dashboard host here causes Google Error 400: redirect_uri_mismatch
 * unless you manually add https://<dashboard>/__/auth/handler to the GCP OAuth client.
 */
export const firebaseAuthDomain =
  process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || firebaseProjectHost;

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
