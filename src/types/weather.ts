export type Language = 'en' | 'bm';

export type NavSection =
  | 'home'
  | 'stations'
  | 'station-detail'
  | 'compare'
  | 'anomalies'
  | 'alerts'
  | 'import'
  | 'admin'
  | 'settings';

export type WeatherMetric = 'rainfall' | 'temp' | 'humidity' | 'wind' | 'api';
export type Granularity = 'monthly' | 'seasonal' | 'yearly';
export type RegionName =
  | 'West Coast'
  | 'East Coast'
  | 'North'
  | 'South'
  | 'Borneo';

export interface MonthlyObservation {
  year: number;
  month: number; // 1-12
  ym: string; // e.g. '2021-01'
  label: string; // e.g. 'Jan 2021'
  rainfallMm: number;
  baselineRainMm: number;
  meanTempC: number;
  maxTempC: number;
  minTempC: number;
  baselineTempC: number;
  humidityPct: number;
  windKmh: number;
  apiIndex: number;
  rainyDays: number;
}

export interface WeatherStation {
  code: string;
  name: string;
  state: string;
  region: RegionName;
  lat: number;
  lon: number;
  elevationM: number;
  svgX: number;
  svgY: number;
  status: 'active' | 'maintenance';
  slopePerDecadeC: number;
  rSquared: number;
  nov2026RainfallMm: number;
  nov2026MeanTempC: number;
  nov2026MaxTempC: number;
  nov2026HumidityPct: number;
  nov2026WindKmh: number;
  nov2026Api: number;
  nov2026RainyDays: number;
  cachedInsightEn: string;
  cachedInsightBm: string;
  monthlyStats: MonthlyObservation[];
}

export interface WeatherAnomaly {
  id: string;
  stationCode: string;
  stationName: string;
  region: RegionName;
  dateLabel: string;
  ym: string;
  metric: WeatherMetric;
  titleEn: string;
  titleBm: string;
  valueDisplay: string;
  zScore: number;
  severity: 'critical' | 'high' | 'moderate';
  descriptionEn: string;
  descriptionBm: string;
}

export interface WeatherAlert {
  id: string;
  stationCode: string;
  stationName: string;
  metric: WeatherMetric;
  titleEn: string;
  titleBm: string;
  reading: string;
  zScore: string;
  triggeredAt: string;
  severity: 'critical' | 'warning';
  unread: boolean;
}

export interface AlertRule {
  id: string;
  name: string;
  stationScope: string;
  metric: WeatherMetric;
  threshold: string;
  enabled: boolean;
}

export interface AppSettings {
  tempUnit: 'C' | 'F';
  rainUnit: 'mm' | 'in';
  zThreshold: number;
  darkMode: boolean;
}
