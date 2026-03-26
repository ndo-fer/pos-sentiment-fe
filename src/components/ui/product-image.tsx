"use client";

import Image from "next/image";
import { useState } from "react";
import { Package } from "lucide-react";
import { cn } from "@/lib/utils";

interface ProductImageProps {
  src: string | null;
  alt: string;
  sizes: string;
  wrapperClassName?: string;
  imageClassName?: string;
  iconClassName?: string;
  fallbackClassName?: string;
}

export function ProductImage({
  src,
  alt,
  sizes,
  wrapperClassName,
  imageClassName,
  iconClassName,
  fallbackClassName,
}: ProductImageProps) {
  const [failedSrcs, setFailedSrcs] = useState<Record<string, true>>({});
  const shouldShowFallback = !src || failedSrcs[src] === true;

  return (
    <div
      className={cn(
        "relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-blue-950 dark:to-indigo-950",
        fallbackClassName,
        wrapperClassName
      )}
    >
      {!shouldShowFallback && src ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          unoptimized
          className={cn("object-cover", imageClassName)}
          onError={() =>
            setFailedSrcs((current) =>
              current[src] ? current : { ...current, [src]: true }
            )
          }
        />
      ) : (
        <Package
          className={cn("h-8 w-8 text-blue-300 dark:text-blue-700", iconClassName)}
        />
      )}
    </div>
  );
}
