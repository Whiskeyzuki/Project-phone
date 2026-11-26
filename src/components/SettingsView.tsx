import { Check, Globe, Map, Moon, RotateCcw, Sun } from 'lucide-react';
import { UI_TEXT } from '../utils/i18n';
import { AppLanguage, AppSettings, AppTheme, DEFAULT_APP_SETTINGS } from '../utils/settings';

interface SettingsViewProps {
  settings: AppSettings;
  onChangeSettings: (next: AppSettings) => void;
}

export function SettingsView({ settings, onChangeSettings }: SettingsViewProps) {
  const copy = UI_TEXT[settings.language].settings;

  const handleLanguageChange = (language: AppLanguage) => {
    onChangeSettings({ ...settings, language });
  };

  const handleThemeChange = (theme: AppTheme) => {
    onChangeSettings({ ...settings, theme });
  };

  const handleToggleMapSync = () => {
    onChangeSettings({
      ...settings,
      syncMapWithTheme: !settings.syncMapWithTheme,
    });
  };

  const handleReset = () => {
    onChangeSettings({ ...DEFAULT_APP_SETTINGS });
  };

  const pairedStyleName = settings.theme === 'dark' ? 'Dark Matter' : 'Voyager';

  return (
    <section
      aria-labelledby="settings-heading"
      data-testid="settings-view"
      className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-16"
    >
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8">
        <div className="pb-6 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-blue-700 dark:text-blue-400 mb-1">
              {copy.kicker}
            </p>
            <h1
              id="settings-heading"
              className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-slate-50 tracking-tight"
            >
              {copy.heading}
            </h1>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
              {copy.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{copy.resetDefaults}</span>
          </button>
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Language Selection */}
          <div className="lg:col-span-6 space-y-4">
            <div>
              <h2 className="inline-flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-slate-50">
                <Globe className="w-4 h-4 text-blue-700 dark:text-blue-400" aria-hidden="true" />
                <span>{copy.languageSectionTitle}</span>
              </h2>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {copy.languageSectionDesc}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="radiogroup" aria-label={copy.languageSectionTitle}>
              <button
                type="button"
                role="radio"
                aria-checked={settings.language === 'pt'}
                data-testid="settings-lang-pt"
                onClick={() => handleLanguageChange('pt')}
                className={`p-4 rounded-xl border text-left transition-colors cursor-pointer flex items-start justify-between gap-3 ${
                  settings.language === 'pt'
                    ? 'border-blue-700 dark:border-blue-500 bg-blue-50/70 dark:bg-blue-950/50 text-slate-900 dark:text-slate-50'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-600'
                }`}
              >
                <div>
                  <span className="block text-sm font-semibold">{copy.ptTitle}</span>
                  <span className="block text-xs text-slate-600 dark:text-slate-400 mt-1 leading-snug">
                    {copy.ptDesc}
                  </span>
                </div>
                <span
                  aria-hidden="true"
                  className={`mt-0.5 w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                    settings.language === 'pt'
                      ? 'bg-blue-700 dark:bg-blue-500 border-blue-700 dark:border-blue-500 text-white'
                      : 'border-slate-300 dark:border-slate-600 text-transparent'
                  }`}
                >
                  <Check className="w-3 h-3" />
                </span>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={settings.language === 'en'}
                data-testid="settings-lang-en"
                onClick={() => handleLanguageChange('en')}
                className={`p-4 rounded-xl border text-left transition-colors cursor-pointer flex items-start justify-between gap-3 ${
                  settings.language === 'en'
                    ? 'border-blue-700 dark:border-blue-500 bg-blue-50/70 dark:bg-blue-950/50 text-slate-900 dark:text-slate-50'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-600'
                }`}
              >
                <div>
                  <span className="block text-sm font-semibold">{copy.enTitle}</span>
                  <span className="block text-xs text-slate-600 dark:text-slate-400 mt-1 leading-snug">
                    {copy.enDesc}
                  </span>
                </div>
                <span
                  aria-hidden="true"
                  className={`mt-0.5 w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                    settings.language === 'en'
                      ? 'bg-blue-700 dark:bg-blue-500 border-blue-700 dark:border-blue-500 text-white'
                      : 'border-slate-300 dark:border-slate-600 text-transparent'
                  }`}
                >
                  <Check className="w-3 h-3" />
                </span>
              </button>
            </div>
          </div>

          {/* Theme & Map Synchronization */}
          <div className="lg:col-span-6 space-y-4">
            <div>
              <h2 className="inline-flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-slate-50">
                {settings.theme === 'dark' ? (
                  <Moon className="w-4 h-4 text-blue-700 dark:text-blue-400" aria-hidden="true" />
                ) : (
                  <Sun className="w-4 h-4 text-blue-700 dark:text-blue-400" aria-hidden="true" />
                )}
                <span>{copy.themeSectionTitle}</span>
              </h2>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {copy.themeSectionDesc}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="radiogroup" aria-label={copy.themeSectionTitle}>
              <button
                type="button"
                role="radio"
                aria-checked={settings.theme === 'light'}
                data-testid="settings-theme-light"
                onClick={() => handleThemeChange('light')}
                className={`p-4 rounded-xl border text-left transition-colors cursor-pointer flex items-start justify-between gap-3 ${
                  settings.theme === 'light'
                    ? 'border-blue-700 dark:border-blue-500 bg-blue-50/70 dark:bg-blue-950/50 text-slate-900 dark:text-slate-50'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-600'
                }`}
              >
                <div>
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold">
                    <Sun className="w-4 h-4 text-amber-500" aria-hidden="true" />
                    <span>{copy.lightTitle}</span>
                  </span>
                  <span className="block text-xs text-slate-600 dark:text-slate-400 mt-1 leading-snug">
                    {copy.lightDesc}
                  </span>
                </div>
                <span
                  aria-hidden="true"
                  className={`mt-0.5 w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                    settings.theme === 'light'
                      ? 'bg-blue-700 dark:bg-blue-500 border-blue-700 dark:border-blue-500 text-white'
                      : 'border-slate-300 dark:border-slate-600 text-transparent'
                  }`}
                >
                  <Check className="w-3 h-3" />
                </span>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={settings.theme === 'dark'}
                data-testid="settings-theme-dark"
                onClick={() => handleThemeChange('dark')}
                className={`p-4 rounded-xl border text-left transition-colors cursor-pointer flex items-start justify-between gap-3 ${
                  settings.theme === 'dark'
                    ? 'border-blue-700 dark:border-blue-500 bg-blue-50/70 dark:bg-blue-950/50 text-slate-900 dark:text-slate-50'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-600'
                }`}
              >
                <div>
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold">
                    <Moon className="w-4 h-4 text-blue-500 dark:text-blue-400" aria-hidden="true" />
                    <span>{copy.darkTitle}</span>
                  </span>
                  <span className="block text-xs text-slate-600 dark:text-slate-400 mt-1 leading-snug">
                    {copy.darkDesc}
                  </span>
                </div>
                <span
                  aria-hidden="true"
                  className={`mt-0.5 w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                    settings.theme === 'dark'
                      ? 'bg-blue-700 dark:bg-blue-500 border-blue-700 dark:border-blue-500 text-white'
                      : 'border-slate-300 dark:border-slate-600 text-transparent'
                  }`}
                >
                  <Check className="w-3 h-3" />
                </span>
              </button>
            </div>

            {/* Automatic CARTO Basemap Sync Toggle */}
            <button
              type="button"
              role="switch"
              aria-checked={settings.syncMapWithTheme}
              data-testid="settings-sync-map-toggle"
              onClick={handleToggleMapSync}
              className="w-full p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 hover:border-slate-300 dark:hover:border-slate-600 text-left transition-colors cursor-pointer flex items-center justify-between gap-4"
            >
              <div className="min-w-0">
                <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100">
                  <Map className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0" aria-hidden="true" />
                  <span>{copy.syncTitle}</span>
                </span>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {copy.syncDesc}
                </p>
              </div>
              <span
                aria-hidden="true"
                className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 flex items-center ${
                  settings.syncMapWithTheme
                    ? 'bg-blue-700 dark:bg-blue-500 justify-end'
                    : 'bg-slate-300 dark:bg-slate-600 justify-start'
                }`}
              >
                <span className="w-5 h-5 rounded-full bg-white shadow-xs" />
              </span>
            </button>
          </div>
        </div>

        {/* Summary footer strip inside Settings */}
        <div className="mt-8 pt-5 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-600 dark:text-slate-400">
          <div className="flex flex-wrap items-center gap-2 font-mono tabular-nums">
            <span className="font-semibold text-slate-900 dark:text-slate-200 font-sans">
              {copy.activeStateLabel}:
            </span>
            <span>{settings.language === 'en' ? 'English (EN)' : 'Português (PT)'}</span>
            <span aria-hidden="true">·</span>
            <span>{settings.theme === 'dark' ? copy.darkTitle : copy.lightTitle}</span>
            {settings.syncMapWithTheme && (
              <>
                <span aria-hidden="true">·</span>
                <span>{copy.activeMapPaired(pairedStyleName)}</span>
              </>
            )}
          </div>
          <p>{copy.savedNote}</p>
        </div>
      </div>
    </section>
  );
}
