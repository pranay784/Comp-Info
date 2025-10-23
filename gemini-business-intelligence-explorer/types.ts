export interface Review {
  text: string;
  author: string;
}

export interface Company {
  title: string;
  uri: string;
  reviews?: Review[];
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface CompanyDetails {
  summary: string;
  sources: GroundingSource[];
  photoUrl?: string;
  ticker?: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
}

// This matches the structure of navigator.geolocation.getCurrentPosition's first argument
export interface GeolocationPosition {
    coords: {
        latitude: number;
        longitude: number;
        altitude: number | null;
        accuracy: number;
        altitudeAccuracy: number | null;
        heading: number | null;
        speed: number | null;
    };
    timestamp: number;
}

export interface MarketInsights {
    summary: string;
    trends: string[];
    opportunities: string[];
    risks: string[];
}

export interface Competitor {
    name: string;
    description: string;
}

export interface CompetitiveAnalysisReport {
    summary: string;
    marketSaturation: string;
    marketGaps: string[];
    keyPlayers: Competitor[];
}
