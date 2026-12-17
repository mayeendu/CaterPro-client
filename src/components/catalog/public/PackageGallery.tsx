"use client";

import { useState } from "react";
import { RemoteImage } from "@/components/shared/RemoteImage";
import { cn } from "@/lib/utils";

export function PackageGallery({ images, name }: { images: string[]; name: string }) {
  const [active, setActive] = useState(0);
  const current = images[active] ?? images[0];

  return (
    <div>
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-mist">
        {current && (
          <RemoteImage
            src={current}
            alt={`${name}, photo ${active + 1} of ${images.length}`}
            fill
            priority
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
        )}
      </div>
      {images.length > 1 && (
        <div className="mt-3 grid grid-cols-5 gap-2">
          {images.map((src, i) => (
            <button
              key={src + i}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Show photo ${i + 1}`}
              aria-pressed={i === active}
              className={cn(
                "relative aspect-square overflow-hidden rounded-md bg-mist outline-offset-2 transition-opacity focus-visible:outline-2 focus-visible:outline-brass",
                i === active ? "ring-2 ring-brass" : "opacity-70 hover:opacity-100"
              )}
            >
              <RemoteImage src={src} alt="" fill sizes="120px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
