import test from 'node:test';
import assert from 'node:assert/strict';
import {
  extractGroundingSources,
  formatOpenMeteoSummary,
  getTravelTipsTopicOptions,
  normalizeTravelTipTopic,
  parseGoogleNewsRssXml,
  parseTravelTipsModelText,
} from './travelTips';

test('normalizeTravelTipTopic validates known topics and falls back to all', () => {
  assert.equal(normalizeTravelTipTopic('season'), 'season');
  assert.equal(normalizeTravelTipTopic('ETIQUETTE'), 'etiquette');
  assert.equal(normalizeTravelTipTopic('transport'), 'transport');
  assert.equal(normalizeTravelTipTopic('practical'), 'practical');
  assert.equal(normalizeTravelTipTopic('unknown'), 'all');
  assert.equal(normalizeTravelTipTopic(null), 'all');
});

test('getTravelTipsTopicOptions returns bilingual topic choices', () => {
  const pt = getTravelTipsTopicOptions('pt');
  const en = getTravelTipsTopicOptions('en');
  assert.equal(pt.length, 5);
  assert.equal(en.length, 5);
  assert.equal(pt[1].label, 'Melhor época');
  assert.equal(en[1].label, 'Best time to visit');
});

test('extractGroundingSources deduplicates valid web URLs and extracts clean domains', () => {
  const chunks = [
    { web: { uri: 'https://www.visitazores.com/en/islands/terceira', title: 'Visit Azores - Terceira' } },
    { web: { uri: 'https://www.visitazores.com/en/islands/terceira', title: 'Duplicate URL' } },
    { web: { uri: 'https://byacores.com/ilha-terceira/', title: 'byAçores' } },
    { web: { uri: 'javascript:alert(1)', title: 'Unsafe' } },
    { maps: { uri: 'https://maps.google.com/?q=terceira' } },
  ];

  const sources = extractGroundingSources(chunks);
  assert.equal(sources.length, 2);
  assert.equal(sources[0].domain, 'visitazores.com');
  assert.equal(sources[0].title, 'Visit Azores - Terceira');
  assert.equal(sources[1].domain, 'byacores.com');
});

test('parseTravelTipsModelText parses fenced JSON and strips inline citation markers', () => {
  const raw = `Here are the latest tips:
\`\`\`json
{
  "overview": "Terceira combines mild Atlantic summers with lively local festivals [1].",
  "tips": [
    {
      "category": "season",
      "title": "Melhor época para visitar",
      "summary": "Entre junho e setembro o tempo é mais seco e decorrem as Sanjoaninas [2].",
      "bullets": ["Junho a setembro: ideal para piscinas naturais", "Maio e outubro: menos multidões"],
      "highlight": "Festas Sanjoaninas em junho"
    },
    {
      "category": "etiquette",
      "title": "Etiqueta local e tradições",
      "summary": "Cumprimentar em pequenas lojas e respeitar os Impérios do Espírito Santo.",
      "bullets": ["Peça licença ao fotografar procissões ou touradas à corda"]
    },
    {
      "category": "transport",
      "title": "Transportes na ilha",
      "summary": "Alugar carro oferece maior liberdade; autocarros EVT ligam Angra e Praia.",
      "bullets": ["Carro: essencial para o interior e miradouros"]
    }
  ]
}
\`\`\``;

  const parsed = parseTravelTipsModelText(raw, 'pt');
  assert.ok(parsed);
  assert.equal(parsed.overview, 'Terceira combines mild Atlantic summers with lively local festivals.');
  assert.equal(parsed.tips.length, 3);
  assert.equal(parsed.tips[0].category, 'season');
  assert.equal(parsed.tips[0].bullets.length, 2);
  assert.equal(parsed.tips[0].highlight, 'Festas Sanjoaninas em junho');
  assert.equal(parsed.tips[2].category, 'transport');
});

test('parseTravelTipsModelText falls back cleanly to Markdown headings if JSON is absent', () => {
  const markdown = `Practical advice for Terceira Island.

## Best Time to Visit
June to September offers the warmest weather for swimming.
- Book rental cars early in summer
- Expect four seasons in one day

## Getting Around Terceira
Driving is the easiest way to reach highland viewpoints.
- EVT buses operate mainly on weekdays`;

  const parsed = parseTravelTipsModelText(markdown, 'en');
  assert.ok(parsed);
  assert.equal(parsed.tips.length, 2);
  assert.equal(parsed.tips[0].category, 'season');
  assert.equal(parsed.tips[0].bullets.length, 2);
  assert.equal(parsed.tips[1].category, 'transport');
});

test('parseGoogleNewsRssXml extracts items, source domains, and deduplicates links', () => {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
  <rss><channel>
    <item>
      <title><![CDATA[Festas Sanjoaninas animam Angra &amp; Praia]]></title>
      <link>https://news.google.com/rss/articles/abc123</link>
      <pubDate>Wed, 25 Nov 2026 10:00:00 GMT</pubDate>
      <source url="https://www.visitazores.com">Visit Azores</source>
    </item>
    <item>
      <title>Duplicate item</title>
      <link>https://news.google.com/rss/articles/abc123</link>
    </item>
    <item>
      <title>EVT atualiza horários na Terceira</title>
      <link>https://news.google.com/rss/articles/def456</link>
      <source url="https://www.evt.pt">EVT</source>
    </item>
  </channel></rss>`;

  const items = parseGoogleNewsRssXml(xml);
  assert.equal(items.length, 2);
  assert.equal(items[0].title, 'Festas Sanjoaninas animam Angra & Praia');
  assert.equal(items[0].domain, 'visitazores.com');
  assert.equal(items[0].sourceName, 'Visit Azores');
  assert.equal(items[1].domain, 'evt.pt');
});

test('formatOpenMeteoSummary formats live Terceira weather in PT and EN', () => {
  const sample = {
    current: { temperature_2m: 18.4, wind_speed_10m: 21.2 },
    daily: {
      temperature_2m_min: [15.1],
      temperature_2m_max: [20.6],
      precipitation_probability_max: [35],
    },
  };
  const pt = formatOpenMeteoSummary(sample, 'pt');
  const en = formatOpenMeteoSummary(sample, 'en');
  assert.ok(pt?.includes('18 °C'));
  assert.ok(pt?.includes('21 km/h'));
  assert.ok(en?.includes('18°C'));
  assert.ok(en?.includes('rain chance 35%'));
});

