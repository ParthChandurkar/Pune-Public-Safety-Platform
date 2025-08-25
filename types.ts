

export enum Role {
  CityAdmin = 'city_admin',
  RegionAdmin = 'region_admin',
  Public = 'public',
}

export enum Region {
  Pune = 'Pune',
  Katraj = 'Katraj',
  Hadapsar = 'Hadapsar',
  Alandi = 'Alandi',
  ALL = 'ALL',
}

export enum Priority {
  High = 'High',
  Medium = 'Medium',
  Low = 'Low',
}

export enum CrimeCategory {
  Theft = 'Theft',
  Assault = 'Assault',
  Burglary = 'Burglary',
  Homicide = 'Homicide',
  Cybercrime = 'Cybercrime',
}

export interface User {
  _id: string;
  username: string;
  role: Role;
  region: Region;
  password?: string;
}

export interface Alert {
  _id: string;
  title: string;
  message: string;
  region: Region;
  priority: Priority;
  createdBy: string;
  createdAt: string;
  expiry: string;
}

export interface Comment {
  _id:string;
  region: Region;
  name: string;
  text: string;
  flagged: boolean;
  createdAt: string;
}

export interface CriminalRecord {
  _id: string;
  name: string;
  age: number;
  crime_type: CrimeCategory | string;
  date_of_crime: string;
  location: Region | string;
  arrested_status: 'Yes' | 'No';
  released_status: 'Yes' | 'No';
  notes: string;
  source_file: string;
  createdBy: string;
  createdAt: string;
}

export interface CrimeData {
  _id: string;
  region: Region;
  month: string;
  category_counts: Record<CrimeCategory, number>;
  latLngIntensity?: { lat: number; lng: number; intensity: number }[];
}

export interface AuditLog {
  _id: string;
  actor: string;
  action: string;
  region: Region;
  entityId?: string;
  timestamp: string;
  meta?: Record<string, any>;
}

export interface AiPrediction {
  region: Region;
  risk_level: 'Low' | 'Medium' | 'High';
  predicted_count_range: [number, number];
  model: { name: string; version: string; last_trained: string };
  explanation?: ShapExplanation;
  zone_analysis?: { safest_zone: string; harmful_zone: string; };
}

export interface DataUpdateLog {
  _id: string;
  region: Region;
  timestamp: string;
  records_updated: number; // e.g., number of months updated
  updated_by: string; 
}

export interface ShapFeature {
  feature: string;
  contribution: number;
}

export interface ShapExplanation {
  human_explanation: string;
  feature_importance: ShapFeature[];
}