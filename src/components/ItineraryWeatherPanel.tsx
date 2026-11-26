import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSun,
  ExternalLink,
  Mountain,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Sun,
  Sunrise,
  Sunset,
  Umbrella,
  Wind,
} from 'lucide-react';
import { getLocalizedTerceiraPlace, getZoneLabel } from '../data/terceiraPlacesEn';
import {
  GeneratedItinerary,
  ItineraryDay,
} from '../types/terceira';
import { formatCurrencyEur, UI_TEXT } from '../utils/i18n';
import {
  buildRainyDayPlanBPreview,
  isHighAltitudeFogSensitive,
} from '../utils/itineraryEngine';
import { AppLanguage } from '../utils/settings';
import {
  createSimulatedRainyDayForecast,
  formatShortForecastDate,
  getWeatherConditionLabel,
  TerceiraWeatherPayload,
  WeatherConditionKind,
  WeatherDayForecast,
} from '../utils/weather';

function WeatherConditionIcon({
  condition,
  className = 'w-4 h-4',
}: {
  condition: WeatherConditionKind;
  className?: string;
}) {
  switch (condition) {
    case 'clear':
      return <Sun className={className} aria-hidden="true" />;
    case 'partly_cloudy':
      return <CloudSun className={className} aria-hidden="true" />;
    case 'cloudy':
      return <Cloud className={className} aria-hidden="true" />;
    case 'fog':
      return <CloudFog className={className} aria-hidden="true" />;
    case 'drizzle':
      return <CloudDrizzle className={className} aria-hidden="true" />;
    case 'rain':
      return <CloudRain className={className} aria-hidden="true" />;
    case 'storm':
      return <CloudLightning className={className} aria-hidden="true" />;
  }
}

interface ItineraryWeatherBarProps {
  weather: TerceiraWeatherPayload | null;
  loading: boolean;
  error: boolean;
  simulatedRain: boolean;
  language: AppLanguage;
  onRefresh: () => void;
  onToggleSimulateRain: () => void;
}

export function ItineraryWeatherBar({
  weather,
  loading,
  error,
  simulatedRain,
  language,
  onRefresh,
  onToggleSimulateRain,
}: ItineraryWeatherBarProps) {
  const copy = UI_TEXT[language].itinerary.weather;

  return (
    <div
      data-testid="itinerary-weather-bar"
      className="mt-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/90 dark:bg-slate-800/60 px-4 py-3 text-xs text-slate-700 dark:text-slate-200 print:hidden"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900 dark:text-slate-50">
            <CloudSun
              className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0"
              aria-hidden="true"
            />
            <span>{copy.sectionTitle}</span>
          </span>

          {loading && !weather ? (
            <span className="text-slate-500 dark:text-slate-400">{copy.loading}</span>
          ) : weather ? (
            <>
              <span className="inline-flex items-center gap-1.5 font-mono tabular-nums text-slate-800 dark:text-slate-100">
                <WeatherConditionIcon
                  condition={weather.current.condition}
                  className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400"
                />
                <span>
                  {copy.nowLabel} {weather.current.temperatureC}°C ·{' '}
                  {getWeatherConditionLabel(weather.current.condition, language)} ·{' '}
                  {copy.windMax(weather.current.windSpeedKmh)}
                </span>
              </span>

              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-medium ${
                  weather.mountainCurrent.fogRisk
                    ? 'bg-amber-100 dark:bg-amber-950/70 text-amber-900 dark:text-amber-200 border border-amber-300 dark:border-amber-700'
                    : 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                }`}
              >
                <Mountain className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>
                  {weather.mountainCurrent.fogRisk
                    ? copy.mountainFogNow
                    : copy.mountainClearNow}{' '}
                  ({weather.mountainCurrent.cloudCover}%)
                </span>
              </span>
            </>
          ) : error ? (
            <span className="text-slate-500 dark:text-slate-400">{copy.unavailable}</span>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            data-testid="simulate-rain-toggle"
            aria-pressed={simulatedRain}
            onClick={onToggleSimulateRain}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg font-medium border transition-colors cursor-pointer ${
              simulatedRain
                ? 'bg-blue-700 dark:bg-blue-600 text-white border-blue-700 dark:border-blue-500'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Umbrella className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{simulatedRain ? copy.simulateRainOff : copy.simulateRainOn}</span>
          </button>

          <a
            href="https://www.spotazores.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-medium bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <span>{copy.spotAzoresLink}</span>
            <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            aria-label={copy.refreshBtn}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-medium bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-60 transition-colors cursor-pointer"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>{loading ? copy.refreshingBtn : copy.refreshBtn}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

interface DayWeatherControlRowProps {
  day: ItineraryDay;
  itinerary: GeneratedItinerary;
  targetDateIso: string;
  forecast: WeatherDayForecast | undefined;
  simulatedRain: boolean;
  hasPlanBBackup: boolean;
  isPreviewOpen: boolean;
  language: AppLanguage;
  onTogglePreview: () => void;
  onApplyPlanB: (updatedDay: ItineraryDay) => void;
  onRestoreOriginal: () => void;
}

export function DayWeatherControlRow({
  day,
  itinerary,
  targetDateIso,
  forecast,
  simulatedRain,
  hasPlanBBackup,
  isPreviewOpen,
  language,
  onTogglePreview,
  onApplyPlanB,
  onRestoreOriginal,
}: DayWeatherControlRowProps) {
  const copy = UI_TEXT[language].itinerary.weather;
  const commonCopy = UI_TEXT[language].itinerary;

  const effectiveForecast = simulatedRain
    ? createSimulatedRainyDayForecast(forecast, targetDateIso)
    : forecast;

  const hasMountainStops = day.stops.some((s) => isHighAltitudeFogSensitive(s.place));
  const showRainAlert = Boolean(effectiveForecast?.isRainy);
  const showFogAlert = Boolean(
    !showRainAlert && effectiveForecast?.mountainFogRisk && hasMountainStops
  );

  // If user opens Plan B manually on a sunny day, default to rainy-day sheltered mode
  const previewOptions =
    showFogAlert && !showRainAlert
      ? { isRainy: false, mountainFogRisk: true }
      : { isRainy: true, mountainFogRisk: true };

  const preview = isPreviewOpen
    ? buildRainyDayPlanBPreview(itinerary, day.dayNumber, previewOptions)
    : null;

  const dateLabel = formatShortForecastDate(targetDateIso, language);

  return (
    <div className="mt-3 space-y-3 print:hidden">
      <div
        data-testid={`day-weather-strip-${day.dayNumber}`}
        className={`rounded-xl border px-3.5 py-2.5 flex flex-col md:flex-row md:items-center justify-between gap-2.5 text-xs ${
          hasPlanBBackup
            ? 'bg-emerald-50/80 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-950 dark:text-emerald-100'
            : showRainAlert
              ? 'bg-blue-50/90 dark:bg-blue-950/50 border-blue-300 dark:border-blue-800 text-slate-800 dark:text-slate-100'
              : showFogAlert
                ? 'bg-amber-50/90 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800 text-amber-950 dark:text-amber-100'
                : 'bg-slate-50 dark:bg-slate-900/70 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
        }`}
      >
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <span className="font-mono font-semibold text-slate-800 dark:text-slate-100 capitalize">
            {dateLabel}
          </span>

          {effectiveForecast ? (
            <>
              <span className="inline-flex items-center gap-1.5 font-medium">
                <WeatherConditionIcon
                  condition={effectiveForecast.condition}
                  className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0"
                />
                <span>{getWeatherConditionLabel(effectiveForecast.condition, language)}</span>
              </span>

              <span className="font-mono tabular-nums">
                {effectiveForecast.tempMinC}–{effectiveForecast.tempMaxC}°C
              </span>

              <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                <Umbrella className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" aria-hidden="true" />
                <span>{copy.rainProb(effectiveForecast.precipitationProbability)}</span>
              </span>

              <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                <Wind className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
                <span>{effectiveForecast.windSpeedMaxKmh} km/h</span>
              </span>

              {effectiveForecast.sunrise && effectiveForecast.sunset && (
                <span className="hidden sm:inline-flex items-center gap-2 font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-0.5">
                    <Sunrise className="w-3.5 h-3.5" aria-hidden="true" />
                    {effectiveForecast.sunrise}
                  </span>
                  <span className="inline-flex items-center gap-0.5">
                    <Sunset className="w-3.5 h-3.5" aria-hidden="true" />
                    {effectiveForecast.sunset}
                  </span>
                </span>
              )}

              {showRainAlert && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-blue-700 dark:bg-blue-600 text-white font-semibold text-[11px]">
                  <CloudRain className="w-3 h-3" aria-hidden="true" />
                  <span>{simulatedRain ? copy.simulatedRainBadge : copy.rainAlertBadge}</span>
                </span>
              )}

              {showFogAlert && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-600 text-white font-semibold text-[11px]">
                  <Mountain className="w-3 h-3" aria-hidden="true" />
                  <span>{copy.fogRiskBadge}</span>
                </span>
              )}
            </>
          ) : (
            <span className="text-slate-500 dark:text-slate-400">{copy.forecastOutOfRange}</span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {hasPlanBBackup ? (
            <>
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-emerald-700 dark:bg-emerald-600 text-white font-semibold text-[11px]">
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{copy.planBAppliedBadge}</span>
              </span>
              <button
                type="button"
                data-testid={`restore-planb-day-${day.dayNumber}`}
                onClick={onRestoreOriginal}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border border-emerald-300 dark:border-emerald-700 hover:bg-emerald-100 dark:hover:bg-emerald-950/60 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{copy.restoreOriginalBtn}</span>
              </button>
            </>
          ) : (
            day.stops.length > 0 && (
              <button
                type="button"
                data-testid={`toggle-planb-day-${day.dayNumber}`}
                aria-expanded={isPreviewOpen}
                onClick={onTogglePreview}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer ${
                  showRainAlert
                    ? 'bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white'
                    : showFogAlert
                      ? 'bg-amber-700 hover:bg-amber-800 dark:bg-amber-500 dark:hover:bg-amber-400 text-white dark:text-slate-950'
                      : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                }`}
              >
                <Umbrella className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {showFogAlert
                    ? copy.planBFogButton
                    : showRainAlert
                      ? copy.planBPreviewBtn
                      : copy.planBButton}
                </span>
              </button>
            )
          )}
        </div>
      </div>

      {/* Inline Preview Card for Rain/Fog Plan B */}
      {isPreviewOpen && preview && !hasPlanBBackup && (
        <div
          data-testid={`planb-preview-day-${day.dayNumber}`}
          className="rounded-xl border-2 border-blue-300 dark:border-blue-700 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-xs space-y-3"
        >
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
            <div>
              <h4 className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-slate-50 flex items-center gap-2">
                <Umbrella
                  className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0"
                  aria-hidden="true"
                />
                <span>
                  {preview.mode === 'fog'
                    ? copy.planBCardTitleFog(day.dayNumber)
                    : copy.planBCardTitle(day.dayNumber)}
                </span>
              </h4>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {copy.planBCardDesc}
              </p>
            </div>

            <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300 shrink-0">
              {copy.planBCostSummary(
                formatCurrencyEur(preview.originalDayCostEur, language),
                formatCurrencyEur(preview.projectedDayCostEur, language)
              )}
            </span>
          </div>

          {preview.replacements.length === 0 ? (
            <p className="text-xs font-medium text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 rounded-lg px-3 py-2.5">
              {preview.mode === 'fog' ? copy.planBNoChangesNeeded : copy.planBAllIndoor}
            </p>
          ) : (
            <ul className="space-y-2">
              {preview.replacements.map((rep) => {
                const fromLoc = getLocalizedTerceiraPlace(rep.fromPlace, language);
                const toLoc = getLocalizedTerceiraPlace(rep.toPlace, language);
                const reasonLabel =
                  rep.reason === 'fog'
                    ? copy.reasonFog
                    : rep.reason === 'closed'
                      ? copy.reasonClosed
                      : copy.reasonRain;
                return (
                  <li
                    key={rep.stopId}
                    className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 px-3 py-2.5 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="line-through text-slate-500 dark:text-slate-400">
                        {fromLoc.name}
                      </span>
                      <span className="text-slate-400" aria-hidden="true">
                        →
                      </span>
                      <span className="font-semibold text-slate-900 dark:text-slate-50">
                        {toLoc.name}
                      </span>
                      <span className="text-slate-500 dark:text-slate-400">
                        ({getZoneLabel(toLoc.zone, language)} ·{' '}
                        {formatCurrencyEur(toLoc.estimatedCostEur, language)})
                      </span>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-950/70 text-blue-800 dark:text-blue-300 text-[11px] font-medium self-start sm:self-center shrink-0">
                      {reasonLabel}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}

          {preview.keptPlaces.length > 0 && (
            <p className="text-[11px] text-slate-600 dark:text-slate-400">
              <strong className="font-semibold text-slate-700 dark:text-slate-200">
                {copy.planBKeptLabel}
              </strong>{' '}
              {preview.keptPlaces
                .map((p) => getLocalizedTerceiraPlace(p, language).name)
                .join(' · ')}
            </p>
          )}

          {preview.unreplacedPlaces.length > 0 && (
            <p className="text-[11px] text-amber-800 dark:text-amber-300">
              <strong className="font-semibold">{copy.planBUnreplacedLabel}</strong>{' '}
              {preview.unreplacedPlaces
                .map((p) => getLocalizedTerceiraPlace(p, language).name)
                .join(' · ')}
            </p>
          )}

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              onClick={onTogglePreview}
              className="px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              {commonCopy.cancel}
            </button>
            {preview.replacements.length > 0 && (
              <button
                type="button"
                data-testid={`apply-planb-day-${day.dayNumber}`}
                onClick={() => onApplyPlanB(preview.updatedDay)}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{copy.planBApplyBtn}</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
