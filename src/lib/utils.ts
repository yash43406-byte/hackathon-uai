import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const MOCK_MARKET_DATA = [
  { 
    commodity: "Wheat", 
    price: 2125, 
    forecast: 2245,
    trend: "up", 
    history: [
      { day: 'Mon', price: 2050 },
      { day: 'Tue', price: 2080 },
      { day: 'Wed', price: 2100 },
      { day: 'Thu', price: 2125 },
    ]
  },
  { 
    commodity: "Rice", 
    price: 3850, 
    forecast: 3780,
    trend: "down", 
    history: [
      { day: 'Mon', price: 3950 },
      { day: 'Tue', price: 3900 },
      { day: 'Wed', price: 3880 },
      { day: 'Thu', price: 3850 },
    ]
  },
  { 
    commodity: "Cotton", 
    price: 6200, 
    forecast: 6350,
    trend: "up", 
    history: [
      { day: 'Mon', price: 6000 },
      { day: 'Tue', price: 6100 },
      { day: 'Wed', price: 6150 },
      { day: 'Thu', price: 6200 },
    ]
  },
  { 
    commodity: "Soybean", 
    price: 4500, 
    forecast: 4500,
    trend: "stable", 
    history: [
      { day: 'Mon', price: 4450 },
      { day: 'Tue', price: 4480 },
      { day: 'Wed', price: 4520 },
      { day: 'Thu', price: 4500 },
    ]
  },
];

export const LANGUAGES = [
  { code: "en", name: "English" },
  { code: "hi", name: "Hindi (à¤¹à¤¿à¤¨à¥à¤¦à¥€)" },
  { code: "te", name: "Telugu (à°¤à±†à°²à±à°—à±)" },
  { code: "mr", name: "Marathi (à¤®à¤°à¤¾à¤ à¥€)" },
];

export const MOCK_ALERTS = [
  { id: 1, type: "weather", title: "Heavy Rain Alert", message: "Expected in 48 hours. Secure your harvested crops.", severity: "high" },
  { id: 2, type: "pest", title: "Locust Warning", message: "Swarm detected in neighboring district.", severity: "medium" },
];

export const MOCK_YIELD_DATA = [
  { year: "2020", yield: 2.1 },
  { year: "2021", yield: 2.4 },
  { year: "2022", yield: 2.2 },
  { year: "2023", yield: 2.8 },
  { year: "2024", yield: 3.1 },
];
