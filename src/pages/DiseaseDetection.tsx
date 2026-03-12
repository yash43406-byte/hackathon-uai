import React, { useState, useRef } from 'react';
import { Camera, AlertCircle, Sparkles, RefreshCw, CheckCircle2, Bug } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function DiseaseDetection() {
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<any>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const startScan = async () => {
    setIsScanning(true);
    setScanResult(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      
      // Simulate capture after 3 seconds
      setTimeout(async () => {
        if (videoRef.current) {
          const canvas = document.createElement('canvas');
          canvas.width = videoRef.current.videoWidth;
          canvas.height = videoRef.current.videoHeight;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(videoRef.current, 0, 0);
          const imageData = canvas.toDataURL('image/jpeg');
          
          // Stop stream
          stream.getTracks().forEach(track => track.stop());
          
          // Send to API
          try {
            const res = await fetch('/api/ai/detect-disease', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ image: imageData })
            });
            
            const result = await res.json();
            setScanResult(result);
          } catch (err) {
            console.error("Scan API failed", err);
            setScanResult({
              disease: "Connection Error",
              confidence: 0,
              description: "Could not connect to AI service.",
              treatment: ["Check internet connection"],
              prevention: []
            });
          } finally {
            setIsScanning(false);
          }
        }
      }, 3000);
    } catch (err) {
      console.error("Camera access denied", err);
      setIsScanning(false);
    }
  };

  return (
    <div className="space-y-6 pb-24">
      <div className="flex items-center gap-3 mb-2">
        <div className="w-12 h-12 bg-red-100 dark:bg-red-900/30 text-red-600 rounded-2xl flex items-center justify-center">
          <Bug size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Disease Detection</h1>
          <p className="text-neutral-500 text-sm">AI leaf analysis & treatment</p>
        </div>
      </div>

      {!isScanning && !scanResult && (
        <div className="bg-white dark:bg-neutral-900 rounded-[40px] p-12 text-center border border-black/5 dark:border-white/5 shadow-sm">
          <div className="w-24 h-24 bg-neutral-50 dark:bg-neutral-800 rounded-full flex items-center justify-center mx-auto mb-6">
            <Camera size={40} className="text-neutral-400" />
          </div>
          <h3 className="text-xl font-bold mb-2">Scan your crop</h3>
          <p className="text-neutral-500 mb-8 text-sm">Take a clear photo of the affected leaf for AI diagnosis.</p>
          <button 
            onClick={startScan}
            className="w-full py-5 bg-emerald-600 text-white rounded-3xl font-bold shadow-lg shadow-emerald-200 dark:shadow-none active:scale-95 transition-transform"
          >
            Open Camera
          </button>
        </div>
      )}

      <AnimatePresence>
        {isScanning && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }} 
            className="fixed inset-0 z-[100] bg-black flex flex-col"
          >
            <video ref={videoRef} className="flex-1 object-cover" playsInline muted />
            <div className="absolute inset-0 border-[40px] border-black/40 pointer-events-none">
              <div className="w-full h-full border-2 border-emerald-500/50 rounded-3xl relative overflow-hidden">
                <motion.div 
                  animate={{ top: ['0%', '100%', '0%'] }} 
                  transition={{ duration: 3, repeat: Infinity, ease: "linear" }} 
                  className="absolute left-0 right-0 h-1 bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.8)]" 
                />
              </div>
            </div>
            <div className="p-8 bg-black text-white text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <RefreshCw size={20} className="animate-spin text-emerald-500" />
                <h3 className="text-xl font-bold">Analyzing Crop...</h3>
              </div>
              <p className="text-neutral-400 text-sm">Keep the leaf steady in the frame</p>
              <button onClick={() => setIsScanning(false)} className="mt-6 w-full py-4 bg-neutral-800 rounded-2xl font-bold">Cancel</button>
            </div>
          </motion.div>
        )}

        {scanResult && (
          <motion.div 
            initial={{ y: '100%' }} 
            animate={{ y: 0 }} 
            exit={{ y: '100%' }} 
            className="space-y-6"
          >
            <div className="bg-white dark:bg-neutral-900 rounded-[40px] p-8 border border-black/5 dark:border-white/5 shadow-xl">
              <div className="flex items-center gap-4 mb-8">
                <div className="w-20 h-20 bg-red-100 dark:bg-red-900/30 text-red-600 rounded-3xl flex items-center justify-center">
                  <AlertCircle size={40} />
                </div>
                <div>
                  <h3 className="text-3xl font-bold">{scanResult.disease}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="h-2 w-24 bg-neutral-100 dark:bg-neutral-800 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${scanResult.confidence}%` }}
                        className="h-full bg-emerald-500"
                      />
                    </div>
                    <span className="text-xs font-bold text-emerald-600">{scanResult.confidence}% Confidence</span>
                  </div>
                </div>
              </div>

              <div className="space-y-8">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-widest text-neutral-400 mb-3">Diagnosis</h4>
                  <p className="text-neutral-600 dark:text-neutral-400 leading-relaxed">
                    {scanResult.description}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-6 bg-emerald-50 dark:bg-emerald-900/20 rounded-3xl border border-emerald-100 dark:border-emerald-900/30">
                    <h4 className="text-xs font-bold uppercase tracking-widest text-emerald-700 dark:text-emerald-400 mb-4 flex items-center gap-2">
                      <CheckCircle2 size={16} /> Treatment
                    </h4>
                    <ul className="space-y-3">
                      {scanResult.treatment.map((t: string, i: number) => (
                        <li key={i} className="text-sm text-emerald-900 dark:text-emerald-200 flex items-start gap-3">
                          <span className="mt-1.5 w-1.5 h-1.5 bg-emerald-500 rounded-full flex-shrink-0"></span>
                          {t}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="p-6 bg-blue-50 dark:bg-blue-900/20 rounded-3xl border border-blue-100 dark:border-blue-900/30">
                    <h4 className="text-xs font-bold uppercase tracking-widest text-blue-700 dark:text-blue-400 mb-4 flex items-center gap-2">
                      <Sparkles size={16} /> Prevention
                    </h4>
                    <ul className="space-y-3">
                      {scanResult.prevention.map((p: string, i: number) => (
                        <li key={i} className="text-sm text-blue-900 dark:text-blue-200 flex items-start gap-3">
                          <span className="mt-1.5 w-1.5 h-1.5 bg-blue-500 rounded-full flex-shrink-0"></span>
                          {p}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <button 
                  onClick={() => setScanResult(null)} 
                  className="w-full py-5 bg-neutral-900 dark:bg-neutral-800 text-white rounded-3xl font-bold active:scale-95 transition-transform"
                >
                  Scan Another Leaf
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
