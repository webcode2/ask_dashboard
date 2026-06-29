import { API_URL, getAuthHeaders, parseApiError } from "@/lib/api/client";

const UPLOAD_URL = `${API_URL}/media/upload-url`;
const MEDIA_URL = `${API_URL}/media`;

export async function uploadFileToR2(file: File): Promise<string> {
  const authHeaders = await getAuthHeaders();

  const backendResponse = await fetch(UPLOAD_URL, {
    method: "POST",
    headers: authHeaders,
    body: JSON.stringify({
      filename: file.name,
      contentType: file.type,
    }),
  });

  if (!backendResponse.ok) {
    throw new Error(await parseApiError(backendResponse, "Failed to get upload URL"));
  }

  const { uploadUrl, publicUrl, mediaId } = await backendResponse.json();

  const uploadResponse = await fetch(uploadUrl, {
    method: "PUT",
    headers: {
      "Content-Type": file.type,
    },
    body: file,
  });

  if (!uploadResponse.ok) {
    throw new Error("Failed to upload file to storage");
  }

  const registerResponse = await fetch(MEDIA_URL, {
    method: "POST",
    headers: authHeaders,
    body: JSON.stringify({
      mediaId,
      url: publicUrl,
      filename: file.name,
      contentType: file.type,
    }),
  });

  if (!registerResponse.ok) {
    throw new Error(await parseApiError(registerResponse, "Failed to register uploaded media"));
  }

  return publicUrl;
}
