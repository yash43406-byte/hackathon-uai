import React from 'react';
import { TrendingUp, Leaf, ArrowUpRight, ArrowDownRight, Search, Filter } from 'lucide-react';
import { motion } from 'motion/react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from "recharts";
import { cn, MOCK_MARKET_DATA } from "../lib/utils";

export default function MarketPrices({ isDarkMode }: { isDarkMode: boolean }) {
  return (
    <div className="space-y-6 pb-24">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 rounded-2xl flex items-center justify-center">
            <TrendingUp size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Market Prices</h1>
            <p className="text-neutral-500 text-sm">Real-time Mandi price forecast</p>
          </div>
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" size={18} />
        <input 
          type="text" 
          placeholder="Search commodities..."
          className="w-full p-4 pl-12 bg-white dark:bg-neutral-900 rounded-2xl border border-black/5 dark:border-white/5 outline-none"
        />
        <button className="absolute right-4 top-1/2 -translate-y-1/2 text-emerald-600">
          <Filter size={18} />
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {MOCK_MARKET_DATA.map((item) => (
          <motion.div 
            key={item.commodity}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-6 rounded-[40px] bg-white dark:bg-neutral-900 border border-black/5 dark:border-white/5 space-y-6 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-neutral-50 dark:bg-neutral-800 rounded-2xl flex items-center justify-center shadow-sm border border-black/5 dark:border-white/5">
                  <Leaf size={28} className="text-emerald-600" />
                </div>
                <div>
                  <h4 className="font-bold text-xl">{item.commodity}</h4>
                  <p className="text-[10px] text-neutral-500 uppercase font-bold tracking-widest">Market Trend</p>
                </div>
              </div>
              <div className="text-right">
                <div className={cn(
                  "inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold mb-2",
                  item.trend === 'up' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : 
                  item.trend === 'down' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' : 
                  'bg-neutral-100 text-neutral-700 dark:bg-neutral-700 dark:text-neutral-300'
                )}>
                  {item.trend === 'up' && <ArrowUpRight size={14} />}
                  {item.trend === 'down' && <ArrowDownRight size={14} />}
                  {item.trend.toUpperCase()}
                </div>
                <p className="text-2xl font-black tracking-tight">₹{item.price}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6 py-4 border-y border-black/5 dark:border-white/5">
              <div>
                <p className="text-xs text-neutral-500 font-bold uppercase tracking-wider mb-1">Current Price</p>
                <p className="text-lg font-bold">₹{item.price}<span className="text-xs font-normal opacity-60 ml-1">/quintal</span></p>
              </div>
              <div className="text-right">
                <p className="text-xs text-neutral-500 font-bold uppercase tracking-wider mb-1">AI Forecast</p>
                <p className={cn(
                  "text-lg font-bold",
                  item.forecast > item.price ? "text-emerald-600" : item.forecast < item.price ? "text-red-500" : ""
                )}>₹{item.forecast}<span className="text-xs font-normal opacity-60 ml-1">/quintal</span></p>
              </div>
            </div>
            
            <div className="h-32 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={item.history}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDarkMode ? "#333" : "#f0f0f0"} opacity={0.5} />
                  <XAxis 
                    dataKey="day" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{fontSize: 10, fill: isDarkMode ? '#888' : '#666'}} 
                    padding={{ left: 10, right: 10 }}
                  />
                  <Tooltip 
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="bg-white dark:bg-neutral-900 border border-black/10 dark:border-white/10 p-3 rounded-2xl shadow-2xl text-xs font-bold">
                            <p className="text-neutral-500 mb-1">{payload[0].payload.day}</p>
                            <p className="text-emerald-600 text-sm">₹{payload[0].value}</p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="price" 
                    stroke={item.trend === 'up' ? '#10b981' : item.trend === 'down' ? '#ef4444' : '#737373'} 
                    strokeWidth={4} 
                    dot={{ r: 4, fill: item.trend === 'up' ? '#10b981' : item.trend === 'down' ? '#ef4444' : '#737373', strokeWidth: 0 }}
                    activeDot={{ r: 6, strokeWidth: 0 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
