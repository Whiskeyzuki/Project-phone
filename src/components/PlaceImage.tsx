import { useState } from 'react';
import { Mountain } from 'lucide-react';
import { AppLanguage } from '../utils/settings';

interface PlaceImageProps {
  src: string;
  alt: string;
  title: string;
  className?: string;
  language?: AppLanguage;
}

export function PlaceImage({
  src,
  alt,
  title,
  className = '',
  language = 'pt',
}: PlaceImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-slate-200 via-slate-100 to-slate-200 dark:from-slate-800 dark:via-slate-900 dark:to-slate-800 text-slate-600 dark:text-slate-300 p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Mountain className="w-8 h-8 mb-2 text-slate-400 dark:text-slate-500" aria-hidden="true" />
        <span className="text-sm font-medium text-slate-700 dark:text-slate-200">{title}</span>
        <span className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          {language === 'en' ? 'Terceira Island · Azores' : 'Ilha Terceira · Açores'}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
