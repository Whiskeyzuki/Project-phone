export type InterestCategory =
  | 'volcanoes'
  | 'viewpoints'
  | 'ocean'
  | 'heritage'
  | 'gastronomy';

export type PlaceType =
  | 'museums'
  | 'viewpoints'
  | 'castles_forts'
  | 'caves_volcanoes'
  | 'pools_beaches'
  | 'gardens_lagoons'
  | 'monuments_heritage'
  | 'trails_lighthouses';

export type IslandZone =
  | 'Angra do Heroísmo'
  | 'Praia da Vitória'
  | 'Biscoitos & Norte'
  | 'Interior & Serra';

export type BudgetTier = 'economic' | 'balanced' | 'comfort';

export type TravelPace = 'relaxed' | 'moderate' | 'intense';

export type TimeOfDaySlot = 'Manhã' | 'Tarde' | 'Fim de tarde';

export type AccessibilityNeed =
  | 'reduced_mobility'
  | 'avoid_stairs'
  | 'low_exertion'
  | 'respiratory'
  | 'no_enclosed_spaces'
  | 'visual_support'
  | 'frequent_rest_wc'
  | 'sun_heat_sensitive';

export type MobilityLevel = 'accessible' | 'moderate' | 'challenging';

export interface PlaceAccessibilityInfo {
  mobilityLevel: MobilityLevel;
  carAccessToView: boolean;
  stepFreeAccess: boolean;
  hasStairsOrSteepSlope: boolean;
  unevenTerrain: boolean;
  enclosedSpace: boolean;
  sulfurOrHumidity: boolean;
  lowLightArea: boolean;
  hasNearbyRestrooms: boolean;
  hasSeatingOrShade: boolean;
  highPhysicalExertion: boolean;
  accessibilityNote: string;
  healthCaution?: string;
}

export interface ImageAttribution {
  sourceName: string;
  author: string;
  license: string;
  sourceUrl: string;
  licenseUrl?: string;
}

export type PlaceOperationalStatus = 'open' | 'temporarily_closed';

export interface TerceiraPlace {
  id: string;
  name: string;
  zone: IslandZone;
  placeType: PlaceType;
  category: InterestCategory;
  secondaryCategories: InterestCategory[];
  estimatedCostEur: number;
  costNote: string;
  durationHours: number;
  bestTimeOfDay: TimeOfDaySlot;
  shortSummary: string;
  description: string;
  photoTip: string;
  practicalTip: string;
  image: string;
  imageAlt: string;
  imageAttribution: ImageAttribution;
  elevationOrFeature: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  accessibility: PlaceAccessibilityInfo;
  status?: PlaceOperationalStatus;
  closureNote?: string;
}

export interface ItineraryPreferences {
  days: number;
  startDate?: string;
  budgetTier: BudgetTier;
  maxTotalBudgetEur: number;
  interests: InterestCategory[];
  pace: TravelPace;
  accessibilityNeeds?: AccessibilityNeed[];
}

export interface ItineraryStop {
  stopId: string;
  place: TerceiraPlace;
  slot: TimeOfDaySlot;
}

export interface ItineraryDay {
  dayNumber: number;
  title: string;
  primaryZone: IslandZone;
  stops: ItineraryStop[];
  estimatedDayCostEur: number;
  estimatedHours: number;
  estimatedTravelKm: number;
}

export interface GeneratedItinerary {
  id: string;
  title: string;
  createdAt: string;
  preferences: ItineraryPreferences;
  days: ItineraryDay[];
  totalEstimatedCostEur: number;
  totalStops: number;
  budgetStatus: 'within' | 'tight' | 'over';
  budgetNote: string;
  excludedByAccessibilityCount?: number;
}
