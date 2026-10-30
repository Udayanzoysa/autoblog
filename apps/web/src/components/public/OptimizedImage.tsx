import Image from 'next/image';

interface OptimizedImageProps {
  src: string;
  alt: string;
  className?: string;
  /** Fill a positioned parent instead of fixed width/height. */
  fill?: boolean;
  width?: number;
  height?: number;
  sizes?: string;
  priority?: boolean;
  quality?: number;
}

/**
 * next/image wrapper that tolerates absolute upload URLs from the API host.
 * Decorative images should pass alt="".
 */
export function OptimizedImage({
  src,
  alt,
  className,
  fill = false,
  width,
  height,
  sizes,
  priority = false,
  quality = 75,
}: OptimizedImageProps) {
  const common = {
    src,
    alt,
    className,
    sizes,
    priority,
    quality,
    // Priority/LCP images decode sync so paint isn't deferred behind the queue.
    decoding: (priority ? 'sync' : 'async') as 'sync' | 'async',
    fetchPriority: priority ? ('high' as const) : ('auto' as const),
  };

  if (fill) {
    return <Image {...common} fill />;
  }

  return (
    <Image
      {...common}
      width={width ?? 1200}
      height={height ?? 750}
    />
  );
}
