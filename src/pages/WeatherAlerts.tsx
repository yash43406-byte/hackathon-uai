import React from 'react';
import { CloudSun, AlertCircle, Thermometer, Droplets, Wind, Sun, CloudRain, CloudLightning } from 'lucide-react';
import { motion } from 'motion/react';
import { cn, MOCK_ALERTS } from "../lib/utils";

export default function WeatherAlerts({ profile }: any) {
  const forecast = [
    { day: 'Today', temp: '28°', icon: Sun, desc: 'Sunny' },
    { day: 'Fri', temp: '26°', icon: CloudSun, desc: 'Partly Cloudy' },
    { day: 'Sat', temp: '24°', icon: CloudRain, desc: 'Light Rain' },
    { day: 'Sun', temp: '22°', icon: CloudLightning, desc: 'Storm' },
    { day: 'Mon', temp: '25°', icon: CloudSun, desc: 'Cloudy' },
  ];

  return (
    <div className="space-y-6 pb-24">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 text-blue-600 rounded-2xl flex items-center justify-center">
          <CloudSun size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Weather & Alerts</h1>
          <p className="text-neutral-500 text-sm">Local forecast & safety warnings</p>
        </div>
      </div>

      {/* Current Weather */}
      <div className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-[40px] p-8 text-white shadow-xl shadow-blue-200 dark:shadow-none relative overflow-hidden">
        <div className="absolute top-0 right-0 p-12 opacity-10">
          <CloudSun size={160} />
        </div>
        <div className="relative z-10">
          <div className="flex justify-between items-start mb-8">
            <div>
              <p className="text-blue-100 text-xs font-bold uppercase tracking-widest mb-1">{profile.location}</p>
              <h2 className="text-6xl font-light">28°C</h2>
              <p className="text-lg font-medium flex items-center gap-2 mt-2"><Sun size={24} /> Clear Sky</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-blue-100 mb-1 uppercase font-bold tracking-widest">Humidity</p>
              <div className="text-2xl font-bold">45%</div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 pt-8 border-t border-white/20">
            <div className="text-center">
              <Wind size={20} className="mx-auto mb-2 opacity-70" />
              <p className="text-[10px] uppercase tracking-widest opacity-70 font-bold">Wind Speed</p>
              <p className="text-lg font-bold">12 km/h</p>
            </div>
            <div className="text-center">
              <Droplets size={20} className="mx-auto mb-2 opacity-70" />
              <p className="text-[10px] uppercase tracking-widest opacity-70 font-bold">Rain Prob.</p>
              <p className="text-lg font-bold">12%</p>
            </div>
            <div className="text-center">
              <Thermometer size={20} className="mx-auto mb-2 opacity-70" />
              <p className="text-[10px] uppercase tracking-widest opacity-70 font-bold">Soil Temp</p>
              <p className="text-lg font-bold">24°C</p>
            </div>
          </div>
        </div>
      </div>

      {/* 5-Day Forecast */}
      <div className="bg-white dark:bg-neutral-900 rounded-[40px] p-8 border border-black/5 dark:border-white/5 shadow-sm overflow-x-auto">
        <h3 className="text-xs font-bold uppercase tracking-widest text-neutral-400 mb-6">5-Day Forecast</h3>
        <div className="flex justify-between min-w-[400px]">
          {forecast.map((f, i) => (
            <div key={i} className="text-center space-y-3">
              <p className="text-xs font-bold text-neutral-400">{f.day}</p>
              <div className="w-12 h-12 bg-neutral-50 dark:bg-neutral-800 rounded-2xl flex items-center justify-center mx-auto text-blue-500">
                <f.icon size={24} />
              </div>
              <p className="text-lg font-bold">{f.temp}</p>
              <p className="text-[10px] font-bold text-neutral-500 uppercase">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Active Alerts */}
      <div className="space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-widest text-neutral-400 ml-4">Active Alerts</h3>
        {MOCK_ALERTS.map(alert => (
          <motion.div 
            key={alert.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className={cn(
              "p-6 rounded-[32px] border flex gap-6 items-start shadow-sm",
              alert.severity === 'high' ? "bg-red-50 border-red-100 text-red-900 dark:bg-red-900/20 dark:border-red-900/30 dark:text-red-200" : "bg-amber-50 border-amber-100 text-amber-900 dark:bg-amber-900/20 dark:border-amber-900/30 dark:text-amber-200"
            )}
          >
            <div className={cn(
              "w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0",
              alert.severity === 'high' ? "bg-red-100 dark:bg-red-800/50" : "bg-amber-100 dark:bg-amber-800/50"
            )}>
              <AlertCircle size={24} />
            </div>
            <div>
              <h4 className="font-bold text-lg mb-1">{alert.title}</h4>
              <p className="text-sm opacity-80 leading-relaxed">{alert.message}</p>
              <button className="mt-4 text-xs font-bold uppercase tracking-widest underline">View Details</button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
