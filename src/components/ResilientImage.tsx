import { useState } from 'react';
import { Scale } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  priority?: boolean;
}

export function ResilientImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackTitle,
  priority = false,
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className="w-full h-full min-h-[240px] bg-gradient-to-br from-[#EFECE5] via-[#E5E0D5] to-[#D6CEBE] flex flex-col items-center justify-center p-6 text-center text-[#182825]"
        role="img"
        aria-label={alt}
      >
        <Scale className="w-8 h-8 text-[#8C6B3F] mb-3" />
        <p className="font-serif text-lg font-semibold">{fallbackTitle || alt}</p>
      </div>
    );
  }

  const webpSrc = src.endsWith('.jpg') ? src.replace(/\.jpg$/, '.webp') : undefined;

  return (
    <picture className="block w-full h-full">
      {webpSrc && <source srcSet={webpSrc} type="image/webp" />}
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={priority ? 'high' : 'auto'}
        onError={() => setFailed(true)}
        className={className}
      />
    </picture>
  );
}
