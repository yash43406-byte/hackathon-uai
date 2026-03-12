import React from 'react';
import { 
  CloudSun, 
  Thermometer, 
  Droplets, 
  Wind, 
  Camera, 
  MessageSquare, 
  BarChart3, 
  Sparkles, 
  Zap, 
  TrendingUp, 
  Leaf, 
  ArrowUpRight, 
  ArrowDownRight,
  Droplet,
  AlertCircle,
  CheckCircle2
} from "lucide-react";
import { motion } from "motion/react";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar
} from "recharts";
import { cn, MOCK_MARKET_DATA, MOCK_ALERTS, MOCK_YIELD_DATA } from "../lib/utils";

import { getIrrigationAdvice } from '../services/aiService';

const Card = ({ children, className, title, icon: Icon, subTitle }: any) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className={cn("bg-white dark:bg-neutral-900 rounded-3xl p-6 shadow-sm border border-black/5 dark:border-white/5", className)}
  >
    {title && (
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-neutral-500 flex items-center gap-2">
            {Icon && <Icon size={16} />}
            {title}
          </h3>
          {subTitle && <p className="text-[10px] text-neutral-400 font-medium mt-0.5">{subTitle}</p>}
        </div>
      </div>
    )}
    {children}
  </motion.div>
);

export default function Dashboard({ profile, onAction, generateInsights, performanceInsights, isGeneratingInsights, isDarkMode }: any) {
  const [irrigationAdvice, setIrrigationAdvice] = React.useState<string>("Analyzing soil and weather data...");

  React.useEffect(() => {
    const fetchIrrigation = async () => {
      try {
        const advice = await getIrrigationAdvice({
          soilMoisture: "62%",
          rainfallProb: "12%",
          temperature: "28°C",
          cropType: profile.cropsGrown?.[0] || "General"
        });
        setIrrigationAdvice(advice);
      } catch (err) {
        setIrrigationAdvice("Unable to fetch irrigation advice at this time.");
      }
    };
    fetchIrrigation();
  }, [profile]);

  return (
    <div className="space-y-6 pb-24">
      {/* Alerts Section */}
      <div className="space-y-3">
        {MOCK_ALERTS.map(alert => (
          <motion.div 
            key={alert.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className={cn(
              "p-4 rounded-2xl border flex gap-4 items-start",
              alert.severity === 'high' ? "bg-red-50 border-red-100 text-red-900 dark:bg-red-900/20 dark:border-red-900/30 dark:text-red-200" : "bg-amber-50 border-amber-100 text-amber-900 dark:bg-amber-900/20 dark:border-amber-900/30 dark:text-amber-200"
            )}
          >
            <AlertCircle className="mt-1 flex-shrink-0" size={20} />
            <div>
              <h4 className="font-bold text-sm">{alert.title}</h4>
              <p className="text-xs opacity-80">{alert.message}</p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Weather Card */}
      <Card className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white border-none shadow-blue-200">
        <div className="flex justify-between items-start">
          <div>
            <p className="text-blue-100 text-xs font-bold uppercase tracking-widest mb-1">{profile.location}</p>
            <h2 className="text-4xl font-light">28°C</h2>
            <p className="text-sm font-medium flex items-center gap-1 mt-1"><CloudSun size={16} /> Partly Cloudy</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-blue-100 mb-2">Rainfall Prob.</p>
            <div className="text-xl font-bold">12%</div>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-white/20">
          <div className="text-center">
            <Thermometer size={16} className="mx-auto mb-1 opacity-70" />
            <p className="text-[10px] uppercase tracking-tighter opacity-70">Humidity</p>
            <p className="text-sm font-bold">45%</p>
          </div>
          <div className="text-center">
            <Wind size={16} className="mx-auto mb-1 opacity-70" />
            <p className="text-[10px] uppercase tracking-tighter opacity-70">Wind</p>
            <p className="text-sm font-bold">12 km/h</p>
          </div>
          <div className="text-center">
            <Droplets size={16} className="mx-auto mb-1 opacity-70" />
            <p className="text-[10px] uppercase tracking-tighter opacity-70">Soil Moist.</p>
            <p className="text-sm font-bold">62%</p>
          </div>
        </div>
      </Card>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-4">
        <button onClick={() => onAction('scan')} className="bg-emerald-600 text-white p-6 rounded-3xl flex flex-col items-center gap-3 shadow-lg active:scale-95 transition-transform">
          <Camera size={28} />
          <span className="font-bold text-sm">Scan Crop</span>
        </button>
        <button onClick={() => onAction('chat')} className="bg-white dark:bg-neutral-900 p-6 rounded-3xl flex flex-col items-center gap-3 shadow-sm border border-black/5 dark:border-white/5 active:scale-95 transition-transform">
          <MessageSquare size={28} className="text-emerald-600" />
          <span className="font-bold text-sm">AI Chat</span>
        </button>
      </div>

      {/* Analytics Section */}
      <Card title="Farm Performance" icon={BarChart3} subTitle="Historical Yield (Tons/Acre)">
        <div className="h-48 w-full mt-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={MOCK_YIELD_DATA}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDarkMode ? "#333" : "#f0f0f0"} />
              <XAxis dataKey="year" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: isDarkMode ? '#888' : '#666'}} />
              <YAxis hide />
              <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', backgroundColor: isDarkMode ? '#171717' : '#fff' }} />
              <Bar dataKey="yield" fill="#10b981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        
        <div className="mt-6">
          {!performanceInsights ? (
            <button 
              onClick={generateInsights}
              disabled={isGeneratingInsights}
              className="w-full py-4 bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-600 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition-colors border border-emerald-600/20"
            >
              {isGeneratingInsights ? (
                <div className="w-4 h-4 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <Sparkles size={16} />
              )}
              Generate AI Insights
            </button>
          ) : (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4"
            >
              <div className="p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-2xl border border-emerald-100 dark:border-emerald-900/30">
                <div className="flex items-center gap-2 mb-2">
                  <Zap size={16} className="text-emerald-600" />
                  <h4 className="text-xs font-bold uppercase tracking-widest text-emerald-700 dark:text-emerald-400">AI Optimization Tip</h4>
                </div>
                <p className="text-sm text-emerald-900 dark:text-emerald-200 leading-relaxed">
                  {performanceInsights.optimization}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3">
                <div className="p-4 bg-blue-50 dark:bg-blue-900/10 rounded-2xl border border-blue-100 dark:border-blue-900/20">
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-blue-600 mb-1">Resource Allocation</h4>
                  <p className="text-xs text-blue-900 dark:text-blue-200">{performanceInsights.resources}</p>
                </div>
                <div className="p-4 bg-red-50 dark:bg-red-900/10 rounded-2xl border border-red-100 dark:border-red-900/20">
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-red-600 mb-1">Risk Assessment</h4>
                  <p className="text-xs text-red-900 dark:text-red-200">{performanceInsights.risks}</p>
                </div>
              </div>

              <button 
                onClick={generateInsights}
                className="w-full py-2 text-[10px] font-bold text-neutral-400 hover:text-emerald-600 transition-colors uppercase tracking-widest"
              >
                Refresh Insights
              </button>
            </motion.div>
          )}
        </div>
      </Card>

      {/* Smart Irrigation */}
      <Card title="Smart Irrigation" icon={Droplet} subTitle="AI-Powered Recommendation">
        <div className="flex items-center gap-4 p-4 rounded-2xl bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-900/30">
          <CheckCircle2 className="text-blue-600 dark:text-blue-400" size={24} />
          <div>
            <p className="text-sm font-bold text-blue-900 dark:text-blue-200">AI Recommendation</p>
            <p className="text-xs text-blue-700 dark:text-blue-300">{irrigationAdvice}</p>
          </div>
        </div>
      </Card>

      {/* Market Trends */}
      <Card title="Market Forecast" icon={TrendingUp} subTitle="LSTM Predicted Mandi Prices">
        <div className="space-y-6 mt-4">
          {MOCK_MARKET_DATA.map((item) => (
            <div key={item.commodity} className="p-5 rounded-[32px] bg-neutral-50 dark:bg-neutral-800 border border-neutral-100 dark:border-white/5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white dark:bg-neutral-700 rounded-2xl flex items-center justify-center shadow-sm border border-black/5 dark:border-white/5">
                    <Leaf size={22} className="text-emerald-600" />
                  </div>
                  <div>
                    <h4 className="font-bold text-base">{item.commodity}</h4>
                    <p className="text-[10px] text-neutral-500 uppercase font-bold tracking-widest">Market Trend</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className={cn(
                    "inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-bold mb-1",
                    item.trend === 'up' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : 
                    item.trend === 'down' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' : 
                    'bg-neutral-100 text-neutral-700 dark:bg-neutral-700 dark:text-neutral-300'
                  )}>
                    {item.trend === 'up' && <ArrowUpRight size={12} />}
                    {item.trend === 'down' && <ArrowDownRight size={12} />}
                    {item.trend.toUpperCase()}
                  </div>
                  <p className="text-xl font-bold tracking-tight">₹{item.price}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 py-2 border-y border-black/5 dark:border-white/5">
                <div>
                  <p className="text-[10px] text-neutral-500 font-bold uppercase tracking-wider mb-1">Current</p>
                  <p className="text-sm font-bold">₹{item.price}<span className="text-[10px] font-normal opacity-60 ml-0.5">/q</span></p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-neutral-500 font-bold uppercase tracking-wider mb-1">Forecast</p>
                  <p className={cn(
                    "text-sm font-bold",
                    item.forecast > item.price ? "text-emerald-600" : item.forecast < item.price ? "text-red-500" : ""
                  )}>₹{item.forecast}<span className="text-[10px] font-normal opacity-60 ml-0.5">/q</span></p>
                </div>
              </div>
              
              <div className="h-24 w-full pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={item.history}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDarkMode ? "#333" : "#f0f0f0"} opacity={0.5} />
                    <XAxis 
                      dataKey="day" 
                      axisLine={false} 
                      tickLine={false} 
                      tick={{fontSize: 9, fill: isDarkMode ? '#888' : '#666'}} 
                      padding={{ left: 10, right: 10 }}
                    />
                    <Tooltip 
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          return (
                            <div className="bg-white dark:bg-neutral-900 border border-black/10 dark:border-white/10 p-2 rounded-xl shadow-xl text-[10px] font-bold">
                              <p className="text-neutral-500 mb-0.5">{payload[0].payload.day}</p>
                              <p className="text-emerald-600">₹{payload[0].value}</p>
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
                      strokeWidth={3} 
                      dot={{ r: 3, fill: item.trend === 'up' ? '#10b981' : item.trend === 'down' ? '#ef4444' : '#737373', strokeWidth: 0 }}
                      activeDot={{ r: 5, strokeWidth: 0 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
