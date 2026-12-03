import { useState } from 'react';
import { Scale } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function ResilientImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackTitle,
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

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
