import React, { useState } from 'react';
import { Icon } from './Icon';

interface PlaceImageProps {
  src?: string | null;
  srcSet?: string;
  alt: string;
  className?: string;
  aspectClassName?: string;
}

export const PlaceImage: React.FC<PlaceImageProps> = ({
  src,
  srcSet,
  alt,
  className = '',
  aspectClassName = 'aspect-[16/10]',
}) => {
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(!src);

  if (errored || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex items-center justify-center bg-brand-gradient text-white/90 ${aspectClassName} ${className}`}
      >
        <Icon name="landscape" size={32} />
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-surface-neutral ${aspectClassName} ${className}`}>
      {!loaded && (
        <div className="absolute inset-0 animate-pulse bg-gray-200" aria-hidden="true" />
      )}
      <img
        src={src}
        srcSet={srcSet}
        alt={alt}
        loading="lazy"
        onLoad={() => setLoaded(true)}
        onError={() => setErrored(true)}
        className={`h-full w-full object-cover transition-opacity duration-300 ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
};
