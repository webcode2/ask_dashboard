import { API_URL, getAuthHeaders, parseApiError } from "@/lib/api/client";

export type UploadResult = {
  publicUrl: string;
  mediaId: string;
  filename: string;
};

export type UploadScope =
  | { scope: "quest-intro"; weekNumber: number }
  | { scope: "prayer-audio"; themeId: string; prayerId: string }
  | { scope: "generic" };

/** Returns the public URL after a direct browser upload to R2. */
export async function uploadFileToR2(file: File, uploadScope?: UploadScope): Promise<string> {
  const result = await requestUploadToR2(file, uploadScope);
  return result.publicUrl;
}

export function uploadQuestIntroImage(file: File, weekNumber: number): Promise<string> {
  return uploadFileToR2(file, { scope: "quest-intro", weekNumber });
}

export function uploadPrayerAudio(file: File, themeId: string, prayerId: string): Promise<string> {
  return uploadFileToR2(file, { scope: "prayer-audio", themeId, prayerId });
}

/**
 * 1. Request a short-lived presigned PUT URL from adminApi
 * 2. Upload the file directly to Cloudflare R2 (stable key overwrites prior file)
 * 3. Return metadata so the form can store the public URL until submit
 */
export async function requestUploadToR2(
  file: File,
  uploadScope: UploadScope = { scope: "generic" },
): Promise<UploadResult> {
  const authHeaders = await getAuthHeaders();

  const signatureRes = await fetch(`${API_URL}/media/upload-url`, {
    method: "POST",
    headers: {
      ...authHeaders,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      filename: file.name,
      contentType: file.type || "application/octet-stream",
      ...uploadScope,
    }),
  });

  if (!signatureRes.ok) {
    throw new Error(await parseApiError(signatureRes, "Failed to get upload URL"));
  }

  const { uploadUrl, publicUrl, mediaId, filename } = (await signatureRes.json()) as {
    uploadUrl?: string;
    publicUrl?: string;
    mediaId?: string;
    filename?: string;
  };

  if (!uploadUrl || !publicUrl || !mediaId || !filename) {
    throw new Error("Server did not return complete upload credentials.");
  }

  let putRes: Response;
  try {
    putRes = await fetch(uploadUrl, {
      method: "PUT",
      headers: {
        "Content-Type": file.type || "application/octet-stream",
      },
      body: file,
    });
  } catch (error) {
    if (error instanceof TypeError && /failed to fetch/i.test(error.message)) {
      throw new Error(
        "Upload to storage failed. The R2 bucket may need CORS configured for the dashboard origin."
      );
    }
    throw error;
  }

  if (!putRes.ok) {
    throw new Error(`Upload to storage failed (${putRes.status}).`);
  }

  return { publicUrl, mediaId, filename };
}
