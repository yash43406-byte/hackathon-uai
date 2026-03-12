import React, { useState } from 'react';
import { BarChart3, Map, Calendar, Sprout, Sparkles, TrendingUp } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

import { predictYield } from '../services/aiService';

export default function YieldPrediction({ profile }: { profile?: any }) {
  const [formData, setFormData] = useState({
    crop: '', area: '', season: '', soilType: profile?.soilType || ''
  });
  const [prediction, setPrediction] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await predictYield({
        crop: formData.crop,
        area: formData.area,
        season: formData.season,
        soilType: formData.soilType
      });
      setPrediction(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 pb-24">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 text-blue-600 rounded-2xl flex items-center justify-center">
          <BarChart3 size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Yield Prediction</h1>
          <p className="text-neutral-500 text-sm">Predict harvest output using AI</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="relative">
          <Sprout className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" size={18} />
          <input 
            type="text" placeholder="Crop Name (e.g. Wheat)"
            className="w-full p-4 pl-12 bg-white dark:bg-neutral-800 rounded-2xl border border-black/5 dark:border-white/5 outline-none"
            value={formData.crop}
            onChange={e => setFormData({...formData, crop: e.target.value})}
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="relative">
            <Map className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" size={18} />
            <input 
              type="number" placeholder="Area (Acres)"
              className="w-full p-4 pl-12 bg-white dark:bg-neutral-800 rounded-2xl border border-black/5 dark:border-white/5 outline-none"
              value={formData.area}
              onChange={e => setFormData({...formData, area: e.target.value})}
              required
            />
          </div>
          <div className="relative">
            <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" size={18} />
            <select 
              className="w-full p-4 pl-12 bg-white dark:bg-neutral-800 rounded-2xl border border-black/5 dark:border-white/5 outline-none appearance-none"
              value={formData.season}
              onChange={e => setFormData({...formData, season: e.target.value})}
              required
            >
              <option value="">Select Season</option>
              <option value="Kharif">Kharif</option>
              <option value="Rabi">Rabi</option>
              <option value="Zaid">Zaid</option>
            </select>
          </div>
        </div>

        <div className="relative">
          <TrendingUp className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" size={18} />
          <input 
            type="text" placeholder="Soil Type (e.g. Alluvial, Black)"
            className="w-full p-4 pl-12 bg-white dark:bg-neutral-800 rounded-2xl border border-black/5 dark:border-white/5 outline-none"
            value={formData.soilType}
            onChange={e => setFormData({...formData, soilType: e.target.value})}
            required
          />
        </div>

        <button 
          type="submit"
          disabled={loading}
          className="w-full py-5 bg-blue-600 text-white rounded-3xl font-bold shadow-lg shadow-blue-200 dark:shadow-none flex items-center justify-center gap-2 active:scale-95 transition-transform disabled:opacity-50"
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          ) : (
            <>
              <Sparkles size={20} />
              Predict Yield
            </>
          )}
        </button>
      </form>

      <AnimatePresence>
        {prediction && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-neutral-900 rounded-[40px] p-8 border border-black/5 dark:border-white/5 shadow-xl overflow-hidden relative"
          >
            <div className="absolute top-0 right-0 p-8 opacity-5">
              <BarChart3 size={120} />
            </div>

            <div className="text-center mb-8">
              <h3 className="text-sm font-bold uppercase tracking-widest text-neutral-400 mb-2">Predicted Harvest</h3>
              <div className="text-5xl font-black text-blue-600 mb-2">{prediction.predictedYield}</div>
              <div className="inline-flex items-center gap-1 px-3 py-1 bg-blue-50 dark:bg-blue-900/30 text-blue-600 rounded-full text-xs font-bold">
                {prediction.confidence}% Confidence
              </div>
            </div>

            <div className="space-y-6">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-widest text-neutral-400 mb-3">Key Factors</h4>
                <div className="flex flex-wrap gap-2">
                  {prediction.factors.map((f: string, i: number) => (
                    <span key={i} className="px-4 py-2 bg-neutral-100 dark:bg-neutral-800 rounded-xl text-xs font-medium">
                      {f}
                    </span>
                  ))}
                </div>
              </div>

              <div className="p-6 bg-blue-50 dark:bg-blue-900/20 rounded-3xl border border-blue-100 dark:border-blue-900/30">
                <h4 className="text-xs font-bold uppercase tracking-widest text-blue-700 dark:text-blue-400 mb-2">Expert Advice</h4>
                <p className="text-sm text-blue-900 dark:text-blue-200 leading-relaxed italic">
                  "{prediction.advice}"
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
