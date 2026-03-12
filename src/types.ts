/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface UserProfile {
  id?: string;
  uid?: string;
  email?: string;
  name: string;
  location: string;
  farmSize: string;
  cropsGrown: string[];
  language: string;
  notifications: boolean;
}

export interface MarketData {
  commodity: string;
  price: number;
  change: number;
  trend: "up" | "down" | "stable";
  date: string;
}

export interface DiseaseResult {
  disease: string;
  confidence: number;
  description: string;
  treatment: string[];
  prevention: string[];
}

export interface WeatherData {
  temp: number;
  condition: string;
  humidity: number;
  rainfall: number;
  forecast: { day: string; temp: number; condition: string }[];
}

export interface NavItem {
  id: string;
  label: string;
  icon: string;
}
