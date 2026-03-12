import React, { useState } from 'react';
import { Bug, Search, ShieldCheck, Zap, Info, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from "../lib/utils";

const PESTS = [
  {
    id: 1,
    name: "Aphids",
    crops: ["Wheat", "Cotton", "Vegetables"],
    symptoms: "Yellowing leaves, sticky residue, stunted growth.",
    treatment: "Neem oil spray, introducing ladybugs, soap-water solution.",
    severity: "medium"
  },
  {
    id: 2,
    name: "Locusts",
    crops: ["All Crops"],
    symptoms: "Rapid defoliation, swarms visible in field.",
    treatment: "Organophosphate pesticides, trenching, noise deterrents.",
    severity: "high"
  },
  {
    id: 3,
    name: "Stem Borer",
    crops: ["Rice", "Maize"],
    symptoms: "Dead hearts, white heads, holes in stems.",
    treatment: "Pheromone traps, Trichogramma cards, carbofuran.",
    severity: "high"
  }
];

export default function PestInfo() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPest, setSelectedPest] = useState<any>(null);

  const filteredPests = PESTS.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.crops.some(c => c.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-6 pb-24">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-12 h-12 bg-amber-100 dark:bg-amber-900/30 text-amber-600 rounded-2xl flex items-center justify-center">
          <Bug size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Pest & Protection</h1>
          <p className="text-neutral-500 text-sm">Identify and treat crop pests</p>
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" size={18} />
        <input 
          type="text" 
          placeholder="Search by pest or crop..."
          className="w-full p-4 pl-12 bg-white dark:bg-neutral-900 rounded-2xl border border-black/5 dark:border-white/5 outline-none"
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="space-y-4">
        {filteredPests.map(pest => (
          <motion.button 
            key={pest.id}
            onClick={() => setSelectedPest(pest)}
            className="w-full p-6 bg-white dark:bg-neutral-900 rounded-[32px] border border-black/5 dark:border-white/5 flex items-center justify-between group active:scale-[0.98] transition-all"
          >
            <div className="flex items-center gap-4">
              <div className={cn(
                "w-12 h-12 rounded-2xl flex items-center justify-center",
                pest.severity === 'high' ? "bg-red-50 text-red-600 dark:bg-red-900/20" : "bg-amber-50 text-amber-600 dark:bg-amber-900/20"
              )}>
                <Bug size={24} />
              </div>
              <div className="text-left">
                <h4 className="font-bold text-lg">{pest.name}</h4>
                <p className="text-xs text-neutral-500">{pest.crops.join(", ")}</p>
              </div>
            </div>
            <ChevronRight className="text-neutral-300 group-hover:text-emerald-600 transition-colors" />
          </motion.button>
        ))}
      </div>

      <AnimatePresence>
        {selectedPest && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[120] bg-black/60 backdrop-blur-sm flex items-end"
            onClick={() => setSelectedPest(null)}
          >
            <motion.div 
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              className="bg-white dark:bg-neutral-900 w-full rounded-t-[40px] p-8 max-h-[90vh] overflow-y-auto"
              onClick={e => e.stopPropagation()}
            >
              <div className="w-12 h-1.5 bg-neutral-200 dark:bg-neutral-800 rounded-full mx-auto mb-8" onClick={() => setSelectedPest(null)}></div>
              
              <div className="flex items-center gap-6 mb-8">
                <div className={cn(
                  "w-20 h-20 rounded-3xl flex items-center justify-center",
                  selectedPest.severity === 'high' ? "bg-red-100 text-red-600" : "bg-amber-100 text-amber-600"
                )}>
                  <Bug size={40} />
                </div>
                <div>
                  <h3 className="text-3xl font-bold">{selectedPest.name}</h3>
                  <p className="text-neutral-500 font-medium">Affects: {selectedPest.crops.join(", ")}</p>
                </div>
              </div>

              <div className="space-y-8">
                <div className="p-6 bg-neutral-50 dark:bg-neutral-800 rounded-3xl border border-black/5 dark:border-white/5">
                  <h4 className="text-xs font-bold uppercase tracking-widest text-neutral-400 mb-3 flex items-center gap-2">
                    <Info size={16} /> Symptoms
                  </h4>
                  <p className="text-neutral-600 dark:text-neutral-400 leading-relaxed">
                    {selectedPest.symptoms}
                  </p>
                </div>

                <div className="p-6 bg-emerald-50 dark:bg-emerald-900/20 rounded-3xl border border-emerald-100 dark:border-emerald-900/30">
                  <h4 className="text-xs font-bold uppercase tracking-widest text-emerald-700 dark:text-emerald-400 mb-4 flex items-center gap-2">
                    <ShieldCheck size={16} /> Treatment & Control
                  </h4>
                  <p className="text-emerald-900 dark:text-emerald-200 leading-relaxed">
                    {selectedPest.treatment}
                  </p>
                </div>

                <div className="p-6 bg-blue-50 dark:bg-blue-900/20 rounded-3xl border border-blue-100 dark:border-blue-900/30">
                  <h4 className="text-xs font-bold uppercase tracking-widest text-blue-700 dark:text-blue-400 mb-2 flex items-center gap-2">
                    <Zap size={16} /> AI Tip
                  </h4>
                  <p className="text-sm text-blue-900 dark:text-blue-200 italic">
                    "Early detection is key. Check the underside of leaves during early morning hours."
                  </p>
                </div>

                <button 
                  onClick={() => setSelectedPest(null)} 
                  className="w-full py-5 bg-emerald-600 text-white rounded-3xl font-bold shadow-lg shadow-emerald-200"
                >
                  Got it
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
