"use client";

import { useEffect, useRef, useState } from "react";
import Image, { type ImageProps } from "next/image";
import { cn } from "@/lib/format";

// Shows the image blurred and slightly scaled, then sharpens it once it has loaded.
export function BlurUpImage({ alt, className, onLoad, ...props }: ImageProps) {
  const [loaded, setLoaded] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  // An image can finish loading before React hydrates this component, which would miss onLoad.
  useEffect(() => {
    const img = wrapperRef.current?.querySelector("img");
    if (img?.complete && img.naturalWidth > 0) setLoaded(true);
  }, []);

  return (
    <div ref={wrapperRef} className="absolute inset-0">
      <Image
        {...props}
        alt={alt}
        fill
        onLoad={(event) => {
          setLoaded(true);
          onLoad?.(event);
        }}
        className={cn(
          "transition-[filter,transform] duration-700 ease-out",
          loaded ? "scale-100 blur-0" : "scale-110 blur-xl",
          className,
        )}
      />
    </div>
  );
}
