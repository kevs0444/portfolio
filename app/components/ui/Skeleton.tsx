"use client";

import Image, { type ImageProps } from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { cn } from "./cn";

export function Skeleton({
  className,
  style,
  label,
}: {
  className?: string;
  style?: CSSProperties;
  label?: string;
}) {
  return (
    <span
      className={cn("ui-skeleton", className)}
      style={style}
      aria-hidden={label ? undefined : true}
      role={label ? "status" : undefined}
      aria-label={label}
    />
  );
}

const LINE_WIDTHS = ["100%", "92%", "74%", "86%", "64%"];

export function SkeletonText({
  lines = 3,
  className,
}: {
  lines?: number;
  className?: string;
}) {
  return (
    <div className={cn("ui-skeleton-text", className)} aria-hidden="true">
      {Array.from({ length: lines }, (_, index) => (
        <Skeleton
          key={index}
          className="ui-skeleton-text__line"
          style={{ width: LINE_WIDTHS[index % LINE_WIDTHS.length] }}
        />
      ))}
    </div>
  );
}

export type SkeletonImageProps = ImageProps & {
  wrapperClassName?: string;
  skeletonClassName?: string;
};

export function SkeletonImage({
  wrapperClassName,
  skeletonClassName,
  className,
  onLoad,
  onError,
  alt,
  fill,
  ...rest
}: SkeletonImageProps) {
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    setLoaded(false);
    const node = imgRef.current;
    if (node && node.complete && node.naturalWidth > 0) {
      setLoaded(true);
    }
  }, [rest.src]);

  return (
    <span
      className={cn(
        "ui-skeleton-image",
        fill ? "ui-skeleton-image--fill" : undefined,
        wrapperClassName,
      )}
      data-loaded={loaded ? "true" : "false"}
    >
      <span
        className={cn("ui-skeleton ui-skeleton-image__backdrop", skeletonClassName)}
        aria-hidden="true"
      />
      <Image
        ref={imgRef}
        alt={alt}
        fill={fill}
        className={cn("ui-skeleton-image__img", className)}
        onLoad={(event) => {
          setLoaded(true);
          onLoad?.(event);
        }}
        onError={(event) => {
          setLoaded(true);
          onError?.(event);
        }}
        {...rest}
      />
    </span>
  );
}
