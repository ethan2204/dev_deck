import { createBrowserSupabaseClient } from "@/frontend/lib/supabase/client";

export const MEDIA_BUCKET = "portfolio-media";
export const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;
export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

const MIME_TO_EXT: Record<(typeof ALLOWED_IMAGE_TYPES)[number], string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export interface ImageValidationResult {
  valid: boolean;
  error?: string;
}

/**
 * Validates that a file is a supported static image (JPEG, PNG, WebP) and at most 2MB.
 */
export function validateImageFile(file: {
  type: string;
  size: number;
}): ImageValidationResult {
  if (
    !ALLOWED_IMAGE_TYPES.includes(
      file.type as (typeof ALLOWED_IMAGE_TYPES)[number]
    )
  ) {
    return {
      valid: false,
      error: "Only JPEG, PNG, and WebP images are supported.",
    };
  }

  if (file.size <= 0) {
    return {
      valid: false,
      error: "Image file is empty.",
    };
  }

  if (file.size > MAX_IMAGE_BYTES) {
    return {
      valid: false,
      error: "Image must be 2MB or smaller.",
    };
  }

  return { valid: true };
}

/**
 * Uploads a validated static image to Supabase Storage under `portfolio-media/{userId}/{folder}/{uuid}.{ext}`
 * and returns its public URL.
 */
export async function uploadProfileImage(
  userId: string,
  folder: "avatar" | "projects",
  file: File
): Promise<string> {
  const validation = validateImageFile(file);
  if (!validation.valid) {
    throw new Error(validation.error ?? "Invalid image file.");
  }

  const ext =
    MIME_TO_EXT[file.type as (typeof ALLOWED_IMAGE_TYPES)[number]] ?? "png";
  const path = `${userId}/${folder}/${crypto.randomUUID()}.${ext}`;

  const supabase = createBrowserSupabaseClient();
  const { error } = await supabase.storage
    .from(MEDIA_BUCKET)
    .upload(path, file, {
      contentType: file.type,
      upsert: false,
    });

  if (error) {
    throw new Error(error.message || "Failed to upload image.");
  }

  const { data } = supabase.storage.from(MEDIA_BUCKET).getPublicUrl(path);
  return data.publicUrl;
}
