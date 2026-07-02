type FirebaseAuthError = {
  code?: string;
  message?: string;
};

const AUTH_ERROR_MESSAGES: Record<string, string> = {
  "auth/unauthorized-domain":
    "Sign-in is not available on this site. Please contact your administrator.",
  "auth/invalid-email": "Enter a valid email address.",
  "auth/user-disabled": "This account has been disabled. Please contact support.",
  "auth/user-not-found": "Invalid email or password.",
  "auth/wrong-password": "Invalid email or password.",
  "auth/invalid-credential": "Invalid email or password.",
  "auth/invalid-login-credentials": "Invalid email or password.",
  "auth/email-already-in-use": "An account with this email already exists.",
  "auth/weak-password": "Choose a stronger password and try again.",
  "auth/too-many-requests": "Too many attempts. Please wait a moment and try again.",
  "auth/network-request-failed":
    "Unable to reach the sign-in service. Check your connection and try again.",
  "auth/popup-blocked": "Sign-in was blocked by your browser. Allow pop-ups and try again.",
  "auth/popup-closed-by-user": "Sign-in was cancelled.",
  "auth/cancelled-popup-request": "Sign-in was cancelled.",
  "auth/operation-not-allowed": "This sign-in method is not available.",
  "auth/account-exists-with-different-credential":
    "An account already exists with a different sign-in method.",
};

const SENSITIVE_MESSAGE_PATTERN =
  /firebase|auth\/|unauthorized-domain|cors|bootstrap|secret|token|bearer|forbidden|superadmin|superEditor|internal server/i;

export function isLiveEnvironment(): boolean {
  return process.env.NODE_ENV === "production";
}

function getErrorCode(error: unknown): string | undefined {
  if (error && typeof error === "object" && "code" in error) {
    const code = (error as FirebaseAuthError).code;
    return typeof code === "string" ? code : undefined;
  }
  return undefined;
}

export function sanitizeHttpStatusError(status: number, fallback: string): string {
  switch (status) {
    case 400:
      return "The request could not be processed. Please check your input and try again.";
    case 401:
      return "Your session has expired. Please sign in again.";
    case 403:
      return "You do not have access to perform this action.";
    case 404:
      return "The requested item could not be found.";
    case 409:
      return "This action conflicts with existing data.";
    case 429:
      return "Too many requests. Please try again later.";
    default:
      if (status >= 500) {
        return "Something went wrong. Please try again later.";
      }
      return fallback || "Something went wrong. Please try again.";
  }
}

export function sanitizeApiErrorMessage(
  message: string,
  status: number,
  fallback: string,
): string {
  if (!isLiveEnvironment()) {
    return message || fallback;
  }

  if (!message || SENSITIVE_MESSAGE_PATTERN.test(message)) {
    return sanitizeHttpStatusError(status, fallback);
  }

  return sanitizeHttpStatusError(status, fallback);
}

export function sanitizeAuthError(
  error: unknown,
  fallback = "Sign-in failed. Please try again.",
): string {
  const code = getErrorCode(error);

  if (code && AUTH_ERROR_MESSAGES[code]) {
    return AUTH_ERROR_MESSAGES[code];
  }

  if (isLiveEnvironment()) {
    if (code?.startsWith("auth/")) {
      return fallback;
    }

    if (error instanceof Error && SENSITIVE_MESSAGE_PATTERN.test(error.message)) {
      return fallback;
    }

    return fallback;
  }

  if (code === "auth/unauthorized-domain") {
    return (
      "This domain is not authorized for Firebase sign-in. Add it under " +
      "Firebase Console → Authentication → Settings → Authorized domains."
    );
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
}

export function sanitizeStaffAccessError(error: unknown): string {
  return sanitizeAuthError(error, "You do not have access to this dashboard.");
}
