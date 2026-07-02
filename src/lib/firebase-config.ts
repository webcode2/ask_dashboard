const projectId =
  process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "askwhatsappbot-5182e";

/** Firebase Hosting domain that actually serves /__/auth/* */
export const firebaseProjectHost =
  process.env.NEXT_PUBLIC_FIREBASE_PROJECT_HOST ||
  `${projectId}.firebaseapp.com`;

/**
 * Domain used by Firebase Auth (Google popup/redirect).
 * Local dev: use firebaseProjectHost — Firebase authorized domains only accept "localhost", not "localhost:3000".
 * Production custom domain: set NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN to your app host + keep /__/auth proxy in next.config.ts.
 */
export const firebaseAuthDomain =
  process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || firebaseProjectHost;

export const firebasePublicConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: firebaseAuthDomain,
  projectId,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

export function isFirebaseConfigured(): boolean {
  return Boolean(
    firebasePublicConfig.apiKey &&
      firebasePublicConfig.authDomain &&
      firebasePublicConfig.projectId,
  );
}
