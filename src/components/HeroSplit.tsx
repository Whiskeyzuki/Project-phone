import { ArrowRight, Maximize2 } from 'lucide-react';
import { getLocalizedTerceiraPlace, getZoneLabel } from '../data/terceiraPlacesEn';
import { TerceiraPlace } from '../types/terceira';
import { UI_TEXT } from '../utils/i18n';
import { AppLanguage } from '../utils/settings';
import { PlaceImage } from './PlaceImage';

interface HeroSplitProps {
  featuredPlace: TerceiraPlace;
  totalPlacesCount: number;
  currentDaysCount: number | null;
  language: AppLanguage;
  onOpenBuilder: () => void;
  onOpenItinerary: () => void;
  onExploreGallery: () => void;
  onInspectPhoto: (place: TerceiraPlace) => void;
}

export function HeroSplit({
  featuredPlace,
  totalPlacesCount,
  currentDaysCount,
  language,
  onOpenBuilder,
  onOpenItinerary,
  onExploreGallery,
  onInspectPhoto,
}: HeroSplitProps) {
  const copy = UI_TEXT[language].hero;
  const localizedFeatured = getLocalizedTerceiraPlace(featuredPlace, language);

  return (
    <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-10 lg:pt-12 lg:pb-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
        {/* Left column: typographic hierarchy */}
        <div className="lg:col-span-5 flex flex-col justify-center">
          <p className="text-sm font-medium text-blue-700 dark:text-blue-400 mb-3">
            {copy.kicker}
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-slate-900 dark:text-slate-50 leading-[1.1] text-balance">
            {copy.headline}
          </h1>
          <p className="mt-4 text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
            {copy.lead}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onOpenBuilder}
              className="px-5 py-3 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
              {copy.ctaCreate}
            </button>

            {currentDaysCount !== null && (
              <button
                type="button"
                onClick={onOpenItinerary}
                className="px-4 py-3 text-sm font-medium text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
              >
                {copy.ctaViewItinerary(currentDaysCount)}
              </button>
            )}

            <button
              type="button"
              onClick={onExploreGallery}
              className="inline-flex items-center gap-1.5 px-3 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
              <span>{copy.ctaExplore}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Right column: matching-height photographic centerpiece */}
        <div className="lg:col-span-7">
          <div className="relative h-72 sm:h-96 lg:h-full min-h-[340px] rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800 group">
            <PlaceImage
              src={localizedFeatured.image}
              alt={localizedFeatured.imageAlt}
              title={localizedFeatured.name}
              language={language}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent pointer-events-none" />

            <div className="absolute bottom-0 inset-x-0 p-5 sm:p-6 flex items-end justify-between gap-4">
              <div className="text-white">
                <p className="text-xs text-slate-200 mb-1">
                  {getZoneLabel(localizedFeatured.zone, language)} ·{' '}
                  {localizedFeatured.elevationOrFeature}
                </p>
                <p className="font-display text-lg sm:text-xl font-semibold">
                  {localizedFeatured.name}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onInspectPhoto(featuredPlace)}
                aria-label={`${copy.viewPhoto}: ${localizedFeatured.name}`}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-white bg-slate-900/80 hover:bg-slate-900 backdrop-blur-sm border border-white/20 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{copy.viewPhoto}</span>
              </button>
            </div>
          </div>
          <p className="mt-2 text-right text-[11px] text-slate-500 dark:text-slate-400">
            {copy.photoLabel}:{' '}
            <a
              href={localizedFeatured.imageAttribution.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-slate-300 dark:decoration-slate-600 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
            >
              {localizedFeatured.imageAttribution.author} ·{' '}
              {localizedFeatured.imageAttribution.sourceName} (
              {localizedFeatured.imageAttribution.license})
            </a>
          </p>
        </div>
      </div>

      {/* Full-width 4-column summary strip below hero split */}
      <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 lg:grid-cols-4 gap-6">
        <div>
          <p className="font-mono text-2xl font-semibold text-slate-900 dark:text-slate-50 tabular-nums">
            {totalPlacesCount}
          </p>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{copy.metrics[0]}</p>
        </div>
        <div>
          <p className="font-mono text-2xl font-semibold text-slate-900 dark:text-slate-50 tabular-nums">
            4
          </p>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{copy.metrics[1]}</p>
        </div>
        <div>
          <p className="font-mono text-2xl font-semibold text-slate-900 dark:text-slate-50 tabular-nums">
            {copy.flexibleDaysValue}
          </p>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{copy.metrics[2]}</p>
        </div>
        <div>
          <p className="font-mono text-2xl font-semibold text-slate-900 dark:text-slate-50 tabular-nums">
            {copy.budgetRangeValue}
          </p>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{copy.metrics[3]}</p>
        </div>
      </div>
    </section>
  );
}
