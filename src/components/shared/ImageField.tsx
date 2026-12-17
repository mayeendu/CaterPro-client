"use client";

import { useRef, useState } from "react";
import { ImageUp, LoaderCircle, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RemoteImage } from "@/components/shared/RemoteImage";
import { api, errorMessage } from "@/lib/api";
import type { ApiResponse } from "@/types/catalog";

const MAX_BYTES = 2 * 1024 * 1024;

function isUrl(value: string) {
  return /^https?:\/\/\S+$/.test(value);
}

// An image URL with an upload button. Uploads go to the API, which stores them on ImgBB.
export function ImageField({
  id,
  value,
  onChange,
  invalid,
  describedBy,
  onRemove,
}: {
  id: string;
  value: string;
  onChange: (url: string) => void;
  invalid?: boolean;
  describedBy?: string;
  onRemove?: () => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  async function upload(file: File) {
    if (!file.type.startsWith("image/")) return toast.error("Choose an image file");
    if (file.size > MAX_BYTES) return toast.error("Image must be 2 MB or smaller");
    const body = new FormData();
    body.append("image", file);
    setUploading(true);
    try {
      const res = await api<ApiResponse<{ url: string }>>("/api/uploads/image", { method: "POST", body });
      onChange(res.data.url);
      toast.success("Image uploaded");
    } catch (error) {
      toast.error(errorMessage(error, "Upload failed"));
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div className="flex items-start gap-3">
      <div className="relative size-14 shrink-0 overflow-hidden rounded-md border bg-mist">
        {isUrl(value) ? (
          <RemoteImage src={value} alt="" fill sizes="56px" className="object-cover" />
        ) : (
          <ImageUp className="absolute inset-0 m-auto size-5 text-leaf/40" aria-hidden="true" />
        )}
      </div>
      <div className="flex min-w-0 flex-1 gap-2">
        <Input
          id={id}
          type="url"
          inputMode="url"
          placeholder="https://…"
          value={value}
          onChange={(e) => onChange(e.target.value.trim())}
          aria-invalid={invalid}
          aria-describedby={describedBy}
          className="h-10 min-w-0 bg-white"
        />
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="sr-only"
          tabIndex={-1}
          aria-hidden="true"
          onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])}
        />
        <Button
          type="button"
          variant="outline"
          className="h-10 shrink-0 px-3"
          disabled={uploading}
          onClick={() => fileRef.current?.click()}
        >
          {uploading ? <LoaderCircle className="animate-spin" /> : <ImageUp />}
          <span className="hidden sm:inline">{uploading ? "Uploading" : "Upload"}</span>
          <span className="sr-only sm:hidden">Upload image</span>
        </Button>
        {onRemove && (
          <Button type="button" variant="ghost" className="size-10 shrink-0" onClick={onRemove} aria-label="Remove image">
            <X />
          </Button>
        )}
      </div>
    </div>
  );
}
