import React, { useState } from 'react';
import { Leaf, MapPin, Thermometer, Droplets, FlaskConical, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

import { recommendCrop } from '../services/aiService';

export default function CropRecommendation({ profile }: { profile?: any }) {
  const [formData, setFormData] = useState({
    n: '', p: '', k: '', ph: '', rainfall: '', temperature: '', location: profile?.location || ''
  });
  const [recommendation, setRecommendation] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await recommendCrop({
        soilType: `NPK: ${formData.n}-${formData.p}-${formData.k}`,
        ph: formData.ph,
        rainfall: formData.rainfall,
        temperature: formData.temperature,
        location: formData.location
      });
      setRecommendation(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 pb-24">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 rounded-2xl flex items-center justify-center">
          <Leaf size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Crop Recommendation</h1>
          <p className="text-neutral-500 text-sm">AI-powered soil & climate analysis</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-3 gap-3">
          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase text-neutral-400 ml-2">Nitrogen (N)</label>
            <input 
              type="number" 
              placeholder="0-140"
              className="w-full p-4 bg-white dark:bg-neutral-800 rounded-2xl border border-black/5 dark:border-white/5 focus:ring-2 focus:ring-emerald-500 outline-none"
              value={formData.n}
              onChange={e => setFormData({...formData, n: e.target.value})}
              required
            />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase text-neutral-400 ml-2">Phosphorus (P)</label>
            <input 
              type="number" 
              placeholder="0-145"
              className="w-full p-4 bg-white dark:bg-neutral-800 rounded-2xl border border-black/5 dark:border-white/5 focus:ring-2 focus:ring-emerald-500 outline-none"
              value={formData.p}
              onChange={e => setFormData({...formData, p: e.target.value})}
              required
            />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase text-neutral-400 ml-2">Potassium (K)</label>
            <input 
              type="number" 
              placeholder="0-205"
              className="w-full p-4 bg-white dark:bg-neutral-800 rounded-2xl border border-black/5 dark:border-white/5 focus:ring-2 focus:ring-emerald-500 outline-none"
              value={formData.k}
              onChange={e => setFormData({...formData, k: e.target.value})}
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="relative">
            <FlaskConical className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" size={18} />
            <input 
              type="number" step="0.1" placeholder="Soil pH"
              className="w-full p-4 pl-12 bg-white dark:bg-neutral-800 rounded-2xl border border-black/5 dark:border-white/5 outline-none"
              value={formData.ph}
              onChange={e => setFormData({...formData, ph: e.target.value})}
              required
            />
          </div>
          <div className="relative">
            <Droplets className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" size={18} />
            <input 
              type="number" placeholder="Rainfall (mm)"
              className="w-full p-4 pl-12 bg-white dark:bg-neutral-800 rounded-2xl border border-black/5 dark:border-white/5 outline-none"
              value={formData.rainfall}
              onChange={e => setFormData({...formData, rainfall: e.target.value})}
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="relative">
            <Thermometer className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" size={18} />
            <input 
              type="number" placeholder="Temp (°C)"
              className="w-full p-4 pl-12 bg-white dark:bg-neutral-800 rounded-2xl border border-black/5 dark:border-white/5 outline-none"
              value={formData.temperature}
              onChange={e => setFormData({...formData, temperature: e.target.value})}
              required
            />
          </div>
          <div className="relative">
            <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" size={18} />
            <input 
              type="text" placeholder="Location"
              className="w-full p-4 pl-12 bg-white dark:bg-neutral-800 rounded-2xl border border-black/5 dark:border-white/5 outline-none"
              value={formData.location}
              onChange={e => setFormData({...formData, location: e.target.value})}
              required
            />
          </div>
        </div>

        <button 
          type="submit"
          disabled={loading}
          className="w-full py-5 bg-emerald-600 text-white rounded-3xl font-bold shadow-lg shadow-emerald-200 dark:shadow-none flex items-center justify-center gap-2 active:scale-95 transition-transform disabled:opacity-50"
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          ) : (
            <>
              <Sparkles size={20} />
              Get Recommendation
            </>
          )}
        </button>
      </form>

      <AnimatePresence>
        {recommendation && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-neutral-900 rounded-[40px] p-8 border border-black/5 dark:border-white/5 shadow-xl"
          >
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 rounded-2xl flex items-center justify-center">
                <Leaf size={32} />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-emerald-600">{recommendation.cropName}</h3>
                <p className="text-neutral-500 font-medium">Best suited for your land</p>
              </div>
            </div>

            <div className="space-y-6">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-widest text-neutral-400 mb-2">Why this crop?</h4>
                <p className="text-neutral-600 dark:text-neutral-400 leading-relaxed">
                  {recommendation.reasoning}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-neutral-50 dark:bg-neutral-800 rounded-2xl">
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-neutral-500 mb-1">Expected Yield</h4>
                  <p className="font-bold">{recommendation.expectedYield}</p>
                </div>
                <div className="p-4 bg-neutral-50 dark:bg-neutral-800 rounded-2xl">
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-neutral-500 mb-1">Best Season</h4>
                  <p className="font-bold">{recommendation.plantingSeason}</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
