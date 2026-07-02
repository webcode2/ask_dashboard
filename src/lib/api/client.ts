export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://us-central1-askwhatsappbot-5182e.cloudfunctions.net/adminApi";
export const API_URL = `${API_BASE}/admin`;

export async function getAuthHeaders(): Promise<Record<string, string>> {
  if (process.env.NEXT_PUBLIC_ADMIN_AUTH_BYPASS === "true") {
    return {
      "Content-Type": "application/json",
      Authorization: "Bearer test-token",
    };
  }

  const { getFirebaseIdToken } = await import("@/lib/firebase");
  const token = await getFirebaseIdToken();

  if (!token) {
    throw new Error("You must be signed in to perform this action.");
  }

  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}

export async function parseApiError(res: Response, fallback: string): Promise<string> {
  const text = await res.text();
  let rawMessage = fallback;

  try {
    const errorData = JSON.parse(text) as { error?: string; details?: string };
    if (errorData.details) {
      rawMessage = `${errorData.error || fallback}: ${errorData.details}`;
    } else {
      rawMessage = errorData.error || fallback;
    }
  } catch {
    if (res.status === 404 && process.env.NODE_ENV !== "production") {
      rawMessage = `${fallback} (API route not found — redeploy adminApi)`;
    } else if (text.trim()) {
      rawMessage = text.trim().slice(0, 200);
    }
  }

  const { sanitizeApiErrorMessage } = await import("@/lib/user-facing-errors");
  return sanitizeApiErrorMessage(rawMessage, res.status, fallback);
}
