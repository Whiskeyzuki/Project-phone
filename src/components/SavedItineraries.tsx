import { Accessibility, ArrowRight, Bookmark, Trash2 } from 'lucide-react';
import { getAccessibilityLabel, getLocalizedTerceiraPlace } from '../data/terceiraPlacesEn';
import { GeneratedItinerary } from '../types/terceira';
import { formatItineraryTitle, UI_TEXT } from '../utils/i18n';
import { AppLanguage } from '../utils/settings';
import { PlaceImage } from './PlaceImage';

interface SavedItinerariesProps {
  savedList: GeneratedItinerary[];
  language: AppLanguage;
  onLoadItinerary: (itinerary: GeneratedItinerary) => void;
  onDeleteItinerary: (id: string) => void;
  onCreateNew: () => void;
}

export function SavedItineraries({
  savedList,
  language,
  onLoadItinerary,
  onDeleteItinerary,
  onCreateNew,
}: SavedItinerariesProps) {
  const copy = UI_TEXT[language].saved;
  const dateLocale = language === 'en' ? 'en-GB' : 'pt-PT';

  return (
    <section
      aria-labelledby="saved-heading"
      className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-16"
    >
      <div className="pb-6 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-blue-700 dark:text-blue-400 mb-1">
            {copy.kicker}
          </p>
          <h1
            id="saved-heading"
            className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-slate-50 tracking-tight"
          >
            {copy.heading}
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{copy.subtitle}</p>
        </div>

        <p className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
          {copy.count(savedList.length)}
        </p>
      </div>

      {savedList.length === 0 ? (
        <div className="mt-10 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-10 text-center max-w-xl mx-auto">
          <Bookmark
            className="w-8 h-8 text-slate-400 dark:text-slate-500 mx-auto mb-3"
            aria-hidden="true"
          />
          <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-50">
            {copy.emptyTitle}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">{copy.emptyBody}</p>
          <button
            type="button"
            onClick={onCreateNew}
            className="mt-6 px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors cursor-pointer"
          >
            {copy.createFirst}
          </button>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          {savedList.map((item) => {
            const previewPlaces = item.days
              .flatMap((d) => d.stops.map((s) => getLocalizedTerceiraPlace(s.place, language)))
              .slice(0, 3);
            const dateLabel = new Date(item.createdAt).toLocaleDateString(dateLocale, {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            });
            const localizedTitle = formatItineraryTitle(item.days.length, language);
            const formattedCost =
              language === 'en'
                ? `€${item.totalEstimatedCostEur}`
                : `${item.totalEstimatedCostEur} €`;

            return (
              <article
                key={item.id}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden flex flex-col justify-between"
              >
                <div>
                  {/* 3-photo strip preview */}
                  {previewPlaces.length > 0 && (
                    <div className="grid grid-cols-3 h-32 gap-0.5 bg-slate-100 dark:bg-slate-800">
                      {previewPlaces.map((place) => (
                        <PlaceImage
                          key={place.id}
                          src={place.image}
                          alt={place.imageAlt}
                          title={place.name}
                          language={language}
                          className="w-full h-full object-cover"
                        />
                      ))}
                    </div>
                  )}

                  <div className="p-6">
                    <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                      {copy.savedOn(dateLabel, item.days.length)}
                    </p>
                    <h2 className="mt-1.5 font-display text-xl font-bold text-slate-900 dark:text-slate-50">
                      {localizedTitle}
                    </h2>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 font-mono tabular-nums">
                      {copy.stopsAndCost(item.totalStops, formattedCost)}
                    </p>
                    {item.preferences.accessibilityNeeds &&
                      item.preferences.accessibilityNeeds.length > 0 && (
                        <p className="mt-2 text-xs text-blue-700 dark:text-blue-400 inline-flex items-center gap-1.5">
                          <Accessibility className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>
                            {item.preferences.accessibilityNeeds
                              .map((n) => getAccessibilityLabel(n, language))
                              .join(' · ')}
                          </span>
                        </p>
                      )}
                  </div>
                </div>

                <div className="px-6 pb-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onLoadItinerary(item)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors cursor-pointer"
                  >
                    <span>{copy.openItinerary}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onDeleteItinerary(item.id)}
                    aria-label={copy.deleteAria(localizedTitle)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-lg transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                    <span>{copy.delete}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
