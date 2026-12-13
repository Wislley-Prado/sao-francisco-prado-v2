import React, { useState } from 'react';
import { getOptimizedUrl, getOriginalUrl } from '@/lib/imageUtils';
import { cn } from '@/lib/utils';

interface PackageCardImageProps {
  src?: string | null;
  alt: string;
  width?: number;
  quality?: number;
  className?: string;
  children?: React.ReactNode;
}

/**
 * Exibe a imagem de capa dos cards de pacotes sem cortar textos ou bordas (object-contain)
 * sobre um fundo desfocado em proporção 16:9, no mesmo estilo da galeria interna.
 */
export const PackageCardImage = ({
  src,
  alt,
  width = 700,
  quality = 80,
  className,
  children,
}: PackageCardImageProps) => {
  const [hasError, setHasError] = useState(false);
  const [useFallbackOriginal, setUseFallbackOriginal] = useState(false);

  const originalUrl = src ? getOriginalUrl(src) : '';
  const optimizedUrl = src ? getOptimizedUrl(src, width, quality) : '';
  const displaySrc = useFallbackOriginal ? originalUrl : optimizedUrl;
  const blurSrc = src ? getOptimizedUrl(src, 250, 50) : '';

  return (
    <div
      className={cn(
        'relative aspect-[16/9] w-full overflow-hidden flex items-center justify-center',
        !displaySrc || hasError
          ? 'bg-gradient-to-br from-rio-blue to-water-green'
          : 'bg-slate-950',
        className
      )}
    >
      {displaySrc && !hasError && (
        <>
          <img
            src={useFallbackOriginal ? originalUrl : blurSrc}
            alt=""
            aria-hidden="true"
            loading="lazy"
            decoding="async"
            className="absolute inset-0 w-full h-full object-cover blur-xl opacity-45 scale-110 pointer-events-none"
          />
          <img
            src={displaySrc}
            alt={alt}
            loading="lazy"
            decoding="async"
            className="relative z-10 max-w-full max-h-full object-contain transition-transform duration-300 group-hover:scale-[1.02]"
            onError={() => {
              if (!useFallbackOriginal && originalUrl && displaySrc !== originalUrl) {
                setUseFallbackOriginal(true);
              } else {
                setHasError(true);
              }
            }}
          />
        </>
      )}
      {children}
    </div>
  );
};
