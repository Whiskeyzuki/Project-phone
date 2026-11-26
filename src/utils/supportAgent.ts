import { PlaceType } from '../types/terceira';
import type { AppLanguage, AppTheme } from './settings';

export type SupportAppTab =
  | 'home'
  | 'builder'
  | 'itinerary'
  | 'explore'
  | 'saved'
  | 'settings';

export type SupportActionType = 'tab' | 'explore_type' | 'explore_map';

export interface SupportAction {
  label: string;
  actionType: SupportActionType;
  target: string;
}

export interface SupportChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  actions?: SupportAction[];
  isError?: boolean;
}

export interface SupportAppContext {
  activeTab: SupportAppTab;
  language: AppLanguage;
  theme: AppTheme;
  hasItinerary: boolean;
  itineraryDays: number | null;
  savedCount: number;
  exploreViewMode: 'grid' | 'map';
  selectedPlaceType: PlaceType | 'all';
}

export interface QuickGuideTopic {
  id: string;
  title: string;
  summary: string;
  action: SupportAction;
}

const VALID_TABS = new Set<SupportAppTab>([
  'home',
  'builder',
  'itinerary',
  'explore',
  'saved',
  'settings',
]);

const VALID_PLACE_TYPES = new Set<PlaceType>([
  'museums',
  'viewpoints',
  'castles_forts',
  'caves_volcanoes',
  'pools_beaches',
  'gardens_lagoons',
  'monuments_heritage',
  'trails_lighthouses',
]);

export function isValidSupportAction(action: unknown): action is SupportAction {
  if (!action || typeof action !== 'object') return false;
  const candidate = action as Record<string, unknown>;
  if (typeof candidate.label !== 'string' || candidate.label.trim().length === 0) {
    return false;
  }
  if (candidate.actionType === 'tab') {
    return typeof candidate.target === 'string' && VALID_TABS.has(candidate.target as SupportAppTab);
  }
  if (candidate.actionType === 'explore_type') {
    return (
      typeof candidate.target === 'string' &&
      (candidate.target === 'all' || VALID_PLACE_TYPES.has(candidate.target as PlaceType))
    );
  }
  if (candidate.actionType === 'explore_map') {
    return candidate.target === 'map';
  }
  return false;
}

export function parseSupportAgentResponse(
  payload: unknown
): { reply: string; suggestedActions: SupportAction[] } | null {
  if (!payload || typeof payload !== 'object') return null;
  const obj = payload as Record<string, unknown>;
  if (typeof obj.reply !== 'string' || obj.reply.trim().length === 0) {
    return null;
  }
  const rawActions = Array.isArray(obj.suggestedActions) ? obj.suggestedActions : [];
  const suggestedActions = rawActions
    .filter(isValidSupportAction)
    .slice(0, 3)
    .map((a) => ({
      label: a.label.trim(),
      actionType: a.actionType,
      target: a.target,
    }));

  return {
    reply: obj.reply.trim(),
    suggestedActions,
  };
}

export function buildSupportContextPayload(ctx: SupportAppContext): SupportAppContext {
  return {
    activeTab: VALID_TABS.has(ctx.activeTab) ? ctx.activeTab : 'home',
    language: ctx.language === 'en' ? 'en' : 'pt',
    theme: ctx.theme === 'dark' ? 'dark' : 'light',
    hasItinerary: Boolean(ctx.hasItinerary),
    itineraryDays:
      typeof ctx.itineraryDays === 'number' && Number.isFinite(ctx.itineraryDays)
        ? ctx.itineraryDays
        : null,
    savedCount:
      typeof ctx.savedCount === 'number' && Number.isFinite(ctx.savedCount)
        ? Math.max(0, Math.round(ctx.savedCount))
        : 0,
    exploreViewMode: ctx.exploreViewMode === 'map' ? 'map' : 'grid',
    selectedPlaceType:
      ctx.selectedPlaceType === 'all' || VALID_PLACE_TYPES.has(ctx.selectedPlaceType)
        ? ctx.selectedPlaceType
        : 'all',
  };
}

export function getQuickGuideTopics(language: AppLanguage = 'pt'): QuickGuideTopic[] {
  if (language === 'en') {
    return [
      {
        id: 'guide-create',
        title: '1. Create a personalized itinerary',
        summary:
          'Pick 1–7 days, daily pace, budget cap and interests. Nearby places are grouped together to avoid crossing the island.',
        action: {
          label: 'Open Create Itinerary',
          actionType: 'tab',
          target: 'builder',
        },
      },
      {
        id: 'guide-accessibility',
        title: '2. Accessibility & health filters',
        summary:
          'Select options like step-free access, low exertion, avoiding stairs, enclosed caves or sulfur vents directly in the planner.',
        action: {
          label: 'Configure health needs',
          actionType: 'tab',
          target: 'builder',
        },
      },
      {
        id: 'guide-categories',
        title: '3. Browse Museums, Viewpoints & Castles',
        summary:
          'In Explore Places, filter all 41 Terceira stops by venue type, zone, search keyword or accessibility, and enlarge photos.',
        action: {
          label: 'Explore Museums',
          actionType: 'explore_type',
          target: 'museums',
        },
      },
      {
        id: 'guide-maps',
        title: '4. Interactive CARTO Map & Routes',
        summary:
          'Switch Explore Places to Island Map or check My Itinerary for driving/walking routes, nearby spots and GPS links.',
        action: {
          label: 'Open Island Map',
          actionType: 'explore_map',
          target: 'map',
        },
      },
      {
        id: 'guide-edit-save',
        title: '5. Edit, print & save trips',
        summary:
          'Reorder, swap or remove stops in My Itinerary, print your plan, and store multiple versions in Saved Trips.',
        action: {
          label: 'View My Itinerary',
          actionType: 'tab',
          target: 'itinerary',
        },
      },
      {
        id: 'guide-settings',
        title: '6. Switch Language (PT/EN) & Dark Mode',
        summary:
          'Change between Portuguese and English or toggle Light/Dark theme synced automatically with CARTO Voyager and Dark Matter.',
        action: {
          label: 'Open Settings',
          actionType: 'tab',
          target: 'settings',
        },
      },
    ];
  }

  return [
    {
      id: 'guide-create',
      title: '1. Criar um roteiro à sua medida',
      summary:
        'Escolha de 1 a 7 dias, ritmo diário, orçamento máximo e interesses. O motor junta paragens próximas para evitar viagens longas.',
      action: {
        label: 'Ir para Criar Roteiro',
        actionType: 'tab',
        target: 'builder',
      },
    },
    {
      id: 'guide-accessibility',
      title: '2. Adaptar a mobilidade e saúde',
      summary:
        'Ative opções como acesso sem escadas, esforço reduzido, evitar grutas fechadas ou vapores de enxofre antes de gerar o plano.',
      action: {
        label: 'Configurar acessibilidade',
        actionType: 'tab',
        target: 'builder',
      },
    },
    {
      id: 'guide-categories',
      title: '3. Explorar Museus, Miradouros e Castelos',
      summary:
        'Em Explorar Locais pode filtrar os 41 pontos da Terceira por categoria, zona, pesquisa ou acessibilidade e ampliar fotos.',
      action: {
        label: 'Ver Museus',
        actionType: 'explore_type',
        target: 'museums',
      },
    },
    {
      id: 'guide-maps',
      title: '4. Mapas CARTO e atrações próximas',
      summary:
        'Veja toda a ilha no Mapa Interativo ou consulte em O Meu Roteiro os trajetos de carro/a pé, atrações vizinhas e GPS.',
      action: {
        label: 'Abrir Mapa da Ilha',
        actionType: 'explore_map',
        target: 'map',
      },
    },
    {
      id: 'guide-edit-save',
      title: '5. Editar, imprimir e guardar roteiros',
      summary:
        'Troque, reordene ou remova paragens em O Meu Roteiro, imprima o plano ou guarde várias versões em Roteiros Guardados.',
      action: {
        label: 'Abrir O Meu Roteiro',
        actionType: 'tab',
        target: 'itinerary',
      },
    },
    {
      id: 'guide-settings',
      title: '6. Mudar idioma (PT/EN) e Tema Escuro',
      summary:
        'Alterne entre Português e Inglês ou ative o Tema Escuro sincronizado com os mapas CARTO Voyager e Dark Matter.',
      action: {
        label: 'Abrir Definições',
        actionType: 'tab',
        target: 'settings',
      },
    },
  ];
}

export function getStarterQuestions(language: AppLanguage = 'pt'): string[] {
  if (language === 'en') {
    return [
      'How do I create a budget-friendly itinerary?',
      'Where can I browse only castles and viewpoints?',
      'How do I enable Dark Mode and switch language?',
    ];
  }
  return [
    'Como crio um roteiro económico sem cruzar a ilha?',
    'Onde posso ver apenas castelos, museus e miradouros?',
    'Como ativo as opções de saúde ou o tema escuro?',
  ];
}
