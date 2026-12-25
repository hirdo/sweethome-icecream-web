import { useLayoutEffect, useRef, useState } from "react";
import { lookOf } from "@/lib/iceCream/flavors";
import { cn } from "@/lib/utils";
import FlavorSwatch from "./FlavorSwatch";

interface FlavorPhotoProps {
  src?: string;
  alt: string;
  /** English name, which picks the colours shown while the photo loads or when it is missing. */
  nameEn: string;
  className?: string;
  swatchClassName?: string;
}

/** A flavor's photo. If it cannot be loaded, a scoop in the flavor's colours is shown, never a broken image. */
const FlavorPhoto = ({ src, alt, nameEn, className, swatchClassName }: FlavorPhotoProps) => {
  const image = useRef<HTMLImageElement>(null);
  const [loadedSrc, setLoadedSrc] = useState<string>();
  const [failedSrc, setFailedSrc] = useState<string>();
  const look = lookOf(nameEn);

  // A photo that the browser already has is shown at once, without fading in again.
  useLayoutEffect(() => {
    if (image.current?.complete && image.current.naturalWidth > 0) setLoadedSrc(src);
  }, [src]);

  if (!src || failedSrc === src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={cn("flex shrink-0 items-center justify-center", className)}
        style={{ background: `color-mix(in srgb, ${look.cream} 45%, white)` }}
      >
        <FlavorSwatch look={look} className={cn("h-1/2 aspect-square", swatchClassName)} />
      </div>
    );
  }
  return (
    <div className={cn("shrink-0 overflow-hidden", className)} style={{ background: `color-mix(in srgb, ${look.cream} 45%, white)` }}>
      <img
        ref={image}
        src={src}
        alt={alt}
        loading="lazy"
        onLoad={() => setLoadedSrc(src)}
        onError={() => setFailedSrc(src)}
        className={cn("h-full w-full object-cover transition-opacity duration-300 motion-reduce:transition-none", loadedSrc !== src && "opacity-0")}
      />
    </div>
  );
};

export default FlavorPhoto;
