"use client";

import { useId, useRef, useState, type ChangeEvent } from "react";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { uploadProfileImage, validateImageFile } from "@/frontend/lib/media/upload";

export type ImageUploaderProps = {
  userId: string;
  folder: "avatar" | "projects";
  label?: string;
  helperText?: string;
  buttonLabel?: string;
  value?: string | null;
  onUpload: (url: string) => void;
  onRemove?: () => void;
  disabled?: boolean;
  className?: string;
};

/**
 * Reusable static image uploader for avatars and project screenshots (JPEG, PNG, WebP up to 2MB).
 */
export function ImageUploader({
  userId,
  folder,
  label,
  helperText = "JPEG, PNG, or WebP up to 2MB.",
  buttonLabel,
  value,
  onUpload,
  onRemove,
  disabled = false,
  className = "",
}: ImageUploaderProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const resolvedButtonLabel =
    buttonLabel ?? (value ? "Replace Image" : "Upload Image");

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setError(null);

    const validation = validateImageFile(file);
    if (!validation.valid) {
      setError(validation.error ?? "Invalid image file.");
      event.target.value = "";
      return;
    }

    setIsUploading(true);
    try {
      const publicUrl = await uploadProfileImage(userId, folder, file);
      onUpload(publicUrl);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to upload image."
      );
    } finally {
      setIsUploading(false);
      event.target.value = "";
    }
  }

  return (
    <div className={className}>
      {label && (
        <label
          htmlFor={inputId}
          className="mb-1.5 block text-xs font-medium text-slate-700"
        >
          {label}
        </label>
      )}

      <div className="flex flex-wrap items-center gap-3">
        {value && (
          <div className="relative h-16 w-16 overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={value}
              alt={label ?? "Uploaded image preview"}
              className="h-full w-full object-cover"
            />
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={inputRef}
            id={inputId}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            disabled={disabled || isUploading}
            onChange={handleFileChange}
            className="sr-only"
          />
          <button
            type="button"
            disabled={disabled || isUploading}
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isUploading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <ImagePlus className="h-3.5 w-3.5" />
            )}
            {isUploading ? "Uploading..." : resolvedButtonLabel}
          </button>

          {value && onRemove && (
            <button
              type="button"
              disabled={disabled || isUploading}
              onClick={onRemove}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Remove
            </button>
          )}
        </div>
      </div>

      {helperText && (
        <p className="mt-1 text-xs text-slate-500">{helperText}</p>
      )}

      {error && (
        <p role="alert" className="mt-1 text-xs text-rose-600">
          {error}
        </p>
      )}
    </div>
  );
}
