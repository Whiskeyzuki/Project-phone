import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSupportContextPayload,
  getQuickGuideTopics,
  getStarterQuestions,
  isValidSupportAction,
  parseSupportAgentResponse,
} from './supportAgent';

test('getQuickGuideTopics returns 6 valid topics with valid actions in PT and EN', () => {
  for (const lang of ['pt', 'en'] as const) {
    const topics = getQuickGuideTopics(lang);
    assert.equal(topics.length, 6);
    for (const topic of topics) {
      assert.ok(topic.title.length > 0);
      assert.ok(topic.summary.length > 0);
      assert.equal(isValidSupportAction(topic.action), true);
    }
  }
});

test('getStarterQuestions returns 3 concise prompts in PT and EN', () => {
  assert.equal(getStarterQuestions('pt').length, 3);
  assert.equal(getStarterQuestions('en').length, 3);
});

test('isValidSupportAction validates allowed tabs, place types, and map targets', () => {
  assert.equal(
    isValidSupportAction({ label: 'Criar', actionType: 'tab', target: 'builder' }),
    true
  );
  assert.equal(
    isValidSupportAction({ label: 'Museus', actionType: 'explore_type', target: 'museums' }),
    true
  );
  assert.equal(
    isValidSupportAction({ label: 'Castelos', actionType: 'explore_type', target: 'castles_forts' }),
    true
  );
  assert.equal(
    isValidSupportAction({ label: 'Mapa', actionType: 'explore_map', target: 'map' }),
    true
  );
  // Reject invalid targets or empty labels
  assert.equal(
    isValidSupportAction({ label: 'Bad', actionType: 'tab', target: 'admin_panel' }),
    false
  );
  assert.equal(
    isValidSupportAction({ label: 'Bad', actionType: 'explore_type', target: 'restaurants' }),
    false
  );
  assert.equal(
    isValidSupportAction({ label: '   ', actionType: 'tab', target: 'home' }),
    false
  );
});

test('parseSupportAgentResponse filters invalid actions and preserves up to 3 valid ones', () => {
  const parsed = parseSupportAgentResponse({
    reply: 'Abra o separador Explorar Locais e filtre por Museus.',
    suggestedActions: [
      { label: 'Ver Museus', actionType: 'explore_type', target: 'museums' },
      { label: 'Inválido', actionType: 'tab', target: 'hacked' },
      { label: 'Abrir Mapa', actionType: 'explore_map', target: 'map' },
      { label: 'Criar Roteiro', actionType: 'tab', target: 'builder' },
      { label: 'Definições', actionType: 'tab', target: 'settings' },
    ],
  });

  assert.ok(parsed);
  assert.equal(parsed.reply, 'Abra o separador Explorar Locais e filtre por Museus.');
  assert.equal(parsed.suggestedActions.length, 3);
  assert.deepEqual(
    parsed.suggestedActions.map((a) => a.target),
    ['museums', 'map', 'builder']
  );
  assert.equal(parseSupportAgentResponse({ reply: '' }), null);
});

test('buildSupportContextPayload sanitizes invalid fields safely', () => {
  const safe = buildSupportContextPayload({
    activeTab: 'explore',
    language: 'en',
    theme: 'dark',
    hasItinerary: true,
    itineraryDays: 3,
    savedCount: 2.4,
    exploreViewMode: 'map',
    selectedPlaceType: 'viewpoints',
  });
  assert.equal(safe.activeTab, 'explore');
  assert.equal(safe.savedCount, 2);
  assert.equal(safe.selectedPlaceType, 'viewpoints');
});
