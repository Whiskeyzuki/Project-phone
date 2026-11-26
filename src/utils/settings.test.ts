import assert from 'node:assert/strict';
import test from 'node:test';
import { PLACE_TYPE_ORDER, TERCEIRA_PLACES } from '../data/terceiraPlaces';
import {
  getLocalizedTerceiraPlace,
  getPlaceTypeDescription,
  getPlaceTypeLabel,
  getPlaceTypeSingularLabel,
  getSlotLabel,
  getZoneLabel,
} from '../data/terceiraPlacesEn';
import { findNearbyTerceiraAttractions, formatDistanceKm } from './cartoMaps';
import { formatBudgetNote, formatDayTitle, formatItineraryTitle } from './i18n';
import { getPlaceCompatibility, validatePreferences } from './itineraryEngine';
import {
  DEFAULT_APP_SETTINGS,
  getBasemapForTheme,
  loadAppSettings,
  resolveBasemapForThemeChange,
  sanitizeAppSettings,
  saveAppSettings,
  SETTINGS_STORAGE_KEY,
} from './settings';

test('sanitizeAppSettings falls back safely on invalid storage payloads', () => {
  assert.deepEqual(sanitizeAppSettings(null), DEFAULT_APP_SETTINGS);
  assert.deepEqual(sanitizeAppSettings({ language: 'fr', theme: 'sepia' }), {
    language: 'pt',
    theme: 'light',
    syncMapWithTheme: true,
  });
  assert.deepEqual(
    sanitizeAppSettings({ language: 'en', theme: 'dark', syncMapWithTheme: false }),
    { language: 'en', theme: 'dark', syncMapWithTheme: false }
  );
});

test('loadAppSettings and saveAppSettings round-trip settings in storage', () => {
  const store = new Map<string, string>();
  const mockStorage = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, val: string) => {
      store.set(key, val);
    },
  };

  assert.deepEqual(loadAppSettings(mockStorage), DEFAULT_APP_SETTINGS);

  saveAppSettings(
    { language: 'en', theme: 'dark', syncMapWithTheme: true },
    mockStorage
  );
  assert.ok(store.has(SETTINGS_STORAGE_KEY));
  assert.deepEqual(loadAppSettings(mockStorage), {
    language: 'en',
    theme: 'dark',
    syncMapWithTheme: true,
  });
});

test('theme-to-CARTO basemap sync maps dark->dark_matter and light->voyager', () => {
  assert.equal(getBasemapForTheme('dark'), 'dark_matter');
  assert.equal(getBasemapForTheme('light'), 'voyager');

  assert.equal(resolveBasemapForThemeChange('dark', 'voyager', true), 'dark_matter');
  assert.equal(resolveBasemapForThemeChange('light', 'dark_matter', true), 'voyager');
  assert.equal(resolveBasemapForThemeChange('dark', 'positron', false), 'positron');
});

test('every Terceira place has an authentic English translation and localized helpers', () => {
  for (const place of TERCEIRA_PLACES) {
    const ptPlace = getLocalizedTerceiraPlace(place, 'pt');
    const enPlace = getLocalizedTerceiraPlace(place, 'en');
    assert.equal(ptPlace.name, place.name);
    assert.ok(enPlace.name.length > 0);
    assert.notEqual(enPlace.shortSummary, place.shortSummary);
    assert.notEqual(enPlace.description, place.description);
    assert.notEqual(enPlace.accessibility.accessibilityNote, place.accessibility.accessibilityNote);
  }

  assert.equal(getZoneLabel('Interior & Serra', 'en'), 'Interior & Highlands');
  assert.equal(getZoneLabel('Biscoitos & Norte', 'en'), 'Biscoitos & North');
  assert.equal(getSlotLabel('Fim de tarde', 'en'), 'Late afternoon');
  assert.equal(formatItineraryTitle(3, 'en'), 'Terceira Island in 3 Days');
  assert.equal(formatDayTitle(1, 'Praia da Vitória', 'en'), 'Day 1 · Serra do Cume & Praia Bay');
  assert.ok(formatBudgetNote('within', 10, 165, 'en').includes('€10 of €165'));
  assert.equal(formatDistanceKm(12400, 'en'), '12.4 km');
  assert.equal(formatDistanceKm(12400, 'pt'), '12,4 km');
});

test('localized compatibility warnings, validation and nearby gems respond to language', () => {
  const algar = TERCEIRA_PLACES.find((p) => p.id === 'algar-do-carvao')!;
  const compatEn = getPlaceCompatibility(algar, ['no_enclosed_spaces'], 'en');
  assert.equal(compatEn.compatible, false);
  assert.ok(compatEn.blockers[0].includes('Subterranean'));

  const validationEn = validatePreferences(
    {
      days: 3,
      budgetTier: 'balanced',
      maxTotalBudgetEur: 120,
      interests: [],
      pace: 'moderate',
    },
    'en'
  );
  assert.ok(validationEn && validationEn.includes('Select at least one interest'));

  const angra = TERCEIRA_PLACES.find((p) => p.id === 'angra-do-heroismo')!;
  const nearbyEn = findNearbyTerceiraAttractions(
    angra.coordinates,
    'museums_heritage',
    4000,
    ['angra-do-heroismo'],
    'en'
  );
  assert.ok(nearbyEn.length > 0);
  assert.ok(nearbyEn.some((item) => item.displayName.includes('Cathedral') || item.displayName.includes('Museum')));
});

test('every PlaceType is populated with >= 2 Terceira places and has PT/EN labels', () => {
  for (const place of TERCEIRA_PLACES) {
    assert.ok(
      PLACE_TYPE_ORDER.includes(place.placeType),
      `Place ${place.id} has invalid placeType: ${place.placeType}`
    );
  }

  for (const type of PLACE_TYPE_ORDER) {
    const matching = TERCEIRA_PLACES.filter((p) => p.placeType === type);
    assert.ok(
      matching.length >= 2,
      `Expected at least 2 places for PlaceType "${type}", found ${matching.length}`
    );
    const ptLabel = getPlaceTypeLabel(type, 'pt');
    const enLabel = getPlaceTypeLabel(type, 'en');
    assert.ok(ptLabel.length > 0 && enLabel.length > 0);
    assert.notEqual(ptLabel, enLabel);
    assert.ok(getPlaceTypeSingularLabel(type, 'pt').length > 0);
    assert.ok(getPlaceTypeSingularLabel(type, 'en').length > 0);
    assert.ok(getPlaceTypeDescription(type, 'pt').length > 0);
    assert.ok(getPlaceTypeDescription(type, 'en').length > 0);
  }

  assert.equal(getPlaceTypeLabel('museums', 'pt'), 'Museus');
  assert.equal(getPlaceTypeLabel('museums', 'en'), 'Museums');
  assert.equal(getPlaceTypeLabel('viewpoints', 'pt'), 'Miradouros');
  assert.equal(getPlaceTypeLabel('castles_forts', 'pt'), 'Castelos & Fortalezas');
  assert.equal(getPlaceTypeLabel('castles_forts', 'en'), 'Castles & Fortresses');
});
