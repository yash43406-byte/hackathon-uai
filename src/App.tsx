/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { 
  Leaf, 
  CloudSun, 
  TrendingUp, 
  Mic, 
  Camera, 
  Map as MapIcon, 
  Menu, 
  X, 
  ChevronRight, 
  AlertCircle,
  Thermometer,
  Droplets,
  Wind,
  Search,
  User,
  Bell,
  MessageSquare,
  Droplet,
  Bug,
  BarChart3,
  Sun,
  Moon,
  ArrowRight,
  CheckCircle2,
  Send,
  ArrowUpRight,
  ArrowDownRight,
  Bot,
  Sparkles,
  Zap
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar
} from "recharts";
import { cn, LANGUAGES, MOCK_MARKET_DATA, MOCK_ALERTS, MOCK_YIELD_DATA } from "./lib/utils";
import { UserProfile } from "./types";
import { getChatResponse, getPerformanceInsights, detectDisease } from "./services/aiService";
import Markdown from "react-markdown";

// --- Pages ---
import Dashboard from "./pages/Dashboard";
import CropRecommendation from "./pages/CropRecommendation";
import DiseaseDetection from "./pages/DiseaseDetection";
import YieldPrediction from "./pages/YieldPrediction";
import MarketPrices from "./pages/MarketPrices";
import WeatherAlerts from "./pages/WeatherAlerts";
import PestInfo from "./pages/PestInfo";

import { db, auth } from "./firebase";
import { 
  signInWithPopup, 
  GoogleAuthProvider, 
  onAuthStateChanged, 
  signOut,
  User as FirebaseUser
} from "firebase/auth";
import { 
  doc, 
  getDoc, 
  setDoc, 
  serverTimestamp 
} from "firebase/firestore";

// --- Error Handling ---
enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData.map(provider => ({
        providerId: provider.providerId,
        displayName: provider.displayName,
        email: provider.email,
        photoUrl: provider.photoURL
      })) || []
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

class ErrorBoundary extends React.Component<{children: React.ReactNode}, {hasError: boolean, errorInfo: string}> {
  constructor(props: any) {
    super(props);
    this.state = { hasError: false, errorInfo: "" };
  }

  static getDerivedStateFromError(error: any) {
    return { hasError: true, errorInfo: error.message };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-red-50 dark:bg-red-900/10">
          <div className="bg-white dark:bg-neutral-900 p-8 rounded-[40px] shadow-xl max-w-md w-full border border-red-100 dark:border-red-900/30">
            <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 text-red-600 rounded-2xl flex items-center justify-center mb-6">
              <AlertCircle size={32} />
            </div>
            <h2 className="text-2xl font-bold mb-4">Something went wrong</h2>
            <p className="text-neutral-600 dark:text-neutral-400 mb-6 text-sm leading-relaxed">
              {this.state.errorInfo.startsWith('{') ? "A database error occurred. Please check your permissions." : "An unexpected error occurred."}
            </p>
            <button 
              onClick={() => window.location.reload()}
              className="w-full py-4 bg-red-600 text-white rounded-2xl font-bold shadow-lg shadow-red-200 dark:shadow-none"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// --- Components ---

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

// --- Main App ---

export default function App() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [onboardingStep, setOnboardingStep] = useState(1);
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);

  // Profile State
  const [profile, setProfile] = useState<UserProfile>({
    name: "",
    location: "Punjab, India",
    farmSize: "",
    cropsGrown: [],
    language: "en",
    notifications: true,
  });

  // AI States
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<any>(null);
  const [chatMessages, setChatMessages] = useState<{role: string, text: string, timestamp: string}[]>([]);
  const [currentMessage, setCurrentMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [performanceInsights, setPerformanceInsights] = useState<any>(null);
  const [isGeneratingInsights, setIsGeneratingInsights] = useState(false);
  const [recognition, setRecognition] = useState<any>(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = profile.language === 'hi' ? 'hi-IN' : 'en-IN';

      rec.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setCurrentMessage(transcript);
        setIsListening(false);
      };

      rec.onerror = () => setIsListening(false);
      rec.onend = () => setIsListening(false);

      setRecognition(rec);
    }
  }, [profile.language]);

  const toggleListening = () => {
    if (isListening) {
      recognition?.stop();
      setIsListening(false);
    } else {
      recognition?.start();
      setIsListening(true);
    }
  };

  const generateInsights = async () => {
    setIsGeneratingInsights(true);
    try {
      const data = await getPerformanceInsights(MOCK_YIELD_DATA, profile);
      setPerformanceInsights(data);
    } catch (err) {
      console.error("Failed to generate insights", err);
    } finally {
      setIsGeneratingInsights(false);
    }
  };

  const handleSendMessage = async () => {
    if (!currentMessage.trim()) return;
    
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const newMsg = { role: "user", text: currentMessage, timestamp };
    setChatMessages([...chatMessages, newMsg]);
    setCurrentMessage("");
    setIsTyping(true);

    try {
      const text = await getChatResponse(currentMessage, {
        farmerName: profile.name,
        location: profile.location,
        crops: profile.cropsGrown,
        farmSize: profile.farmSize
      });
      const aiTimestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setChatMessages(prev => [...prev, { role: "ai", text: text || "I'm sorry, I couldn't process that.", timestamp: aiTimestamp }]);
    } catch (err) {
      const errorTimestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setChatMessages(prev => [...prev, { role: "ai", text: "I'm sorry, I'm having trouble connecting right now.", timestamp: errorTimestamp }]);
    } finally {
      setIsTyping(false);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        try {
          const docRef = doc(db, "users", firebaseUser.uid);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            setProfile(docSnap.data() as UserProfile);
            setOnboardingStep(0);
            setActiveTab("dashboard");
          } else {
            // New user, stay on onboarding
            setProfile(prev => ({ ...prev, name: firebaseUser.displayName || "", uid: firebaseUser.uid, email: firebaseUser.email || "" }));
            setOnboardingStep(1);
            setActiveTab("onboarding");
          }
        } catch (error) {
          handleFirestoreError(error, OperationType.GET, `users/${firebaseUser.uid}`);
        }
      } else {
        setActiveTab("login");
      }
      setIsAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Login failed", error);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setActiveTab("login");
    } catch (error) {
      console.error("Logout failed", error);
    }
  };

  const handleSaveProfile = async (finalProfile: UserProfile) => {
    if (!user) return;
    try {
      const docRef = doc(db, "users", user.uid);
      await setDoc(docRef, {
        ...finalProfile,
        uid: user.uid,
        email: user.email,
        updatedAt: new Date().toISOString()
      });
      setProfile(finalProfile);
      setOnboardingStep(0);
      setActiveTab("dashboard");
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}`);
    }
  };

  const renderContent = () => {
    if (!isAuthReady) {
      return (
        <div className="min-h-screen flex items-center justify-center">
          <div className="w-12 h-12 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      );
    }

    if (activeTab === 'login') {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center space-y-8">
          <div className="w-20 h-20 bg-emerald-600 rounded-[32px] flex items-center justify-center text-white shadow-2xl shadow-emerald-200">
            <Leaf size={40} />
          </div>
          <div className="space-y-2">
            <h1 className="text-4xl font-black tracking-tight">AgroPulse</h1>
            <p className="text-neutral-500 font-medium">Your AI-Powered Farming Companion</p>
          </div>
          <button 
            onClick={handleLogin}
            className="w-full max-w-xs py-5 bg-white dark:bg-neutral-900 border border-black/5 dark:border-white/5 rounded-[32px] font-bold flex items-center justify-center gap-3 shadow-sm active:scale-95 transition-transform"
          >
            <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-6 h-6" alt="Google" />
            Sign in with Google
          </button>
        </div>
      );
    }

    switch (activeTab) {
      case 'dashboard':
        return (
          <Dashboard 
            profile={profile} 
            onAction={setActiveTab}
            performanceInsights={performanceInsights}
            isGeneratingInsights={isGeneratingInsights}
            generateInsights={generateInsights}
            isDarkMode={isDarkMode}
          />
        );
      case 'recommendation':
        return <CropRecommendation profile={profile} />;
      case 'disease':
        return <DiseaseDetection />;
      case 'yield':
        return <YieldPrediction profile={profile} />;
      case 'market':
        return <MarketPrices isDarkMode={isDarkMode} />;
      case 'weather':
        return <WeatherAlerts profile={profile} />;
      case 'pest':
        return <PestInfo />;
      case 'profile':
        return (
          <div className="space-y-6">
            <div className="flex flex-col items-center py-8">
              <div className="w-24 h-24 rounded-full bg-neutral-200 border-4 border-white dark:border-neutral-800 shadow-xl overflow-hidden mb-4">
                <img src="https://picsum.photos/seed/farmer/200/200" alt="Profile" referrerPolicy="no-referrer" />
              </div>
              <h2 className="text-2xl font-bold">{profile.name}</h2>
              <p className="text-neutral-500 font-medium">{profile.location}</p>
            </div>
            <Card title="Farm Settings" icon={User}>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-4 bg-neutral-50 dark:bg-neutral-800 rounded-2xl">
                  <span className="font-bold text-sm">Farm Size</span>
                  <span className="text-neutral-500">{profile.farmSize} Acres</span>
                </div>
                <div className="flex justify-between items-center p-4 bg-neutral-50 dark:bg-neutral-800 rounded-2xl">
                  <span className="font-bold text-sm">Language</span>
                  <span className="text-neutral-500">{LANGUAGES.find(l => l.code === profile.language)?.name}</span>
                </div>
              </div>
            </Card>
            <button onClick={handleLogout} className="w-full py-5 bg-red-50 dark:bg-red-900/10 text-red-600 rounded-3xl font-bold mt-4">
              Logout
            </button>
          </div>
        );
      case 'chat':
        return (
          <div className="flex flex-col h-[75vh] bg-white dark:bg-neutral-900 rounded-[40px] shadow-sm border border-black/5 dark:border-white/5 overflow-hidden">
            <div className="p-6 border-b border-black/5 dark:border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 rounded-full flex items-center justify-center">
                  <MessageSquare size={20} />
                </div>
                <div>
                  <h3 className="font-bold">Vani AI Assistant</h3>
                  <p className="text-[10px] text-emerald-600 font-bold uppercase tracking-widest">Online</p>
                </div>
              </div>
              <button 
                onClick={() => setChatMessages([])}
                className="text-[10px] font-bold uppercase tracking-widest text-neutral-400 hover:text-red-500 transition-colors"
              >
                Clear
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {chatMessages.length === 0 && (
                <div className="text-center py-12 space-y-6">
                  <div className="text-neutral-400">
                    <p className="text-sm">Ask me anything about your crops, weather, or market prices.</p>
                  </div>
                  <div className="grid grid-cols-1 gap-2">
                    {[
                      "How to increase wheat yield?",
                      "Weather forecast for today",
                      "Current market price of Rice",
                      "Pest control for Cotton"
                    ].map(q => (
                      <button 
                        key={q}
                        onClick={() => { setCurrentMessage(q); }}
                        className="p-3 text-xs font-bold text-neutral-600 dark:text-neutral-300 bg-neutral-50 dark:bg-neutral-800 border border-neutral-100 dark:border-white/5 rounded-xl hover:border-emerald-500/50 transition-colors text-left"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {chatMessages.map((msg, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={cn(
                    "flex gap-3 max-w-[85%]",
                    msg.role === 'user' ? "ml-auto flex-row-reverse" : "mr-auto"
                  )}
                >
                  <div className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-1",
                    msg.role === 'user' ? "bg-emerald-100 text-emerald-600" : "bg-neutral-100 dark:bg-neutral-800 text-neutral-500"
                  )}>
                    {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                  </div>
                  <div className="space-y-1">
                    <div className={cn(
                      "p-4 rounded-3xl text-sm",
                      msg.role === 'user' ? "bg-emerald-600 text-white rounded-tr-none" : "bg-neutral-100 dark:bg-neutral-800 text-neutral-900 dark:text-white rounded-tl-none"
                    )}>
                      <Markdown>{msg.text}</Markdown>
                    </div>
                    <p className={cn(
                      "text-[10px] text-neutral-400 font-medium px-2",
                      msg.role === 'user' ? "text-right" : "text-left"
                    )}>
                      {msg.timestamp}
                    </p>
                  </div>
                </motion.div>
              ))}
              {isTyping && (
                <div className="flex gap-3 mr-auto">
                  <div className="w-8 h-8 rounded-full bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center flex-shrink-0">
                    <Bot size={16} className="text-neutral-500" />
                  </div>
                  <div className="bg-neutral-100 dark:bg-neutral-800 p-4 rounded-3xl rounded-tl-none flex gap-1 items-center">
                    <span className="w-1.5 h-1.5 bg-neutral-400 rounded-full animate-bounce"></span>
                    <span className="w-1.5 h-1.5 bg-neutral-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                    <span className="w-1.5 h-1.5 bg-neutral-400 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                  </div>
                </div>
              )}
            </div>

            <div className="p-4 border-t border-black/5 dark:border-white/5 flex gap-2 items-center">
              <button 
                onClick={toggleListening}
                className={cn(
                  "w-12 h-12 rounded-2xl flex items-center justify-center transition-all active:scale-95",
                  isListening ? "bg-red-500 text-white animate-pulse" : "bg-neutral-100 dark:bg-neutral-800 text-neutral-500"
                )}
              >
                <Mic size={20} />
              </button>
              <input 
                type="text" 
                value={currentMessage}
                onChange={(e) => setCurrentMessage(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                placeholder={isListening ? "Listening..." : "Type your question..."}
                className="flex-1 p-4 bg-neutral-50 dark:bg-neutral-800 border border-neutral-100 dark:border-white/5 rounded-2xl focus:outline-none dark:text-white"
              />
              <button 
                onClick={handleSendMessage}
                className="w-12 h-12 bg-emerald-600 text-white rounded-2xl flex items-center justify-center shadow-lg active:scale-95 transition-transform"
              >
                <Send size={20} />
              </button>
            </div>
          </div>
        );
      default:
        return null;
    }
  };
  
  const [newCrop, setNewCrop] = useState("");
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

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
          
          // Send to AI Service
          try {
            const result = await detectDisease(imageData);
            setScanResult(result);
          } catch (err) {
            console.error("Scan failed", err);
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

  const renderOnboarding = () => (
    <div className="min-h-screen bg-white dark:bg-black flex flex-col items-center justify-center p-8">
      <AnimatePresence mode="wait">
        {onboardingStep === 1 && (
          <motion.div 
            key="step1"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="w-full max-w-md text-center"
          >
            <div className="w-20 h-20 bg-emerald-600 rounded-3xl flex items-center justify-center text-white mx-auto mb-8 shadow-2xl shadow-emerald-200">
              <Leaf size={40} />
            </div>
            <h1 className="text-4xl font-bold tracking-tight mb-4 dark:text-white">Welcome to AgroPulse</h1>
            <p className="text-neutral-500 dark:text-neutral-400 mb-12">Your personal AI agronomist for a smarter, more profitable farm.</p>
            <button 
              onClick={() => setOnboardingStep(2)}
              className="w-full py-5 bg-emerald-600 text-white rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-emerald-200 active:scale-95 transition-transform"
            >
              Get Started <ArrowRight size={20} />
            </button>
          </motion.div>
        )}

        {onboardingStep === 2 && (
          <motion.div 
            key="step2"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="w-full max-w-md"
          >
            <h2 className="text-2xl font-bold mb-8 dark:text-white">Tell us about yourself</h2>
            <div className="space-y-6">
              <div>
                <label className="text-xs font-bold uppercase tracking-widest text-neutral-400 block mb-2">Full Name</label>
                <input 
                  type="text" 
                  value={profile.name}
                  onChange={(e) => setProfile({...profile, name: e.target.value})}
                  className="w-full p-5 bg-neutral-50 dark:bg-neutral-900 border border-neutral-100 dark:border-white/5 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:text-white"
                  placeholder="e.g. Rajesh Kumar"
                />
              </div>
              <div>
                <label className="text-xs font-bold uppercase tracking-widest text-neutral-400 block mb-2">Location</label>
                <input 
                  type="text" 
                  value={profile.location}
                  onChange={(e) => setProfile({...profile, location: e.target.value})}
                  className="w-full p-5 bg-neutral-50 dark:bg-neutral-900 border border-neutral-100 dark:border-white/5 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:text-white"
                />
              </div>
              <button 
                onClick={() => setOnboardingStep(3)}
                disabled={!profile.name}
                className="w-full py-5 bg-emerald-600 text-white rounded-2xl font-bold disabled:opacity-50 active:scale-95 transition-transform"
              >
                Continue
              </button>
            </div>
          </motion.div>
        )}

        {onboardingStep === 3 && (
          <motion.div 
            key="step3"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="w-full max-w-md"
          >
            <h2 className="text-2xl font-bold mb-8 dark:text-white">Farm Details</h2>
            <div className="space-y-6">
              <div>
                <label className="text-xs font-bold uppercase tracking-widest text-neutral-400 block mb-2">Farm Size (Acres)</label>
                <input 
                  type="number" 
                  value={profile.farmSize}
                  onChange={(e) => setProfile({...profile, farmSize: e.target.value})}
                  className="w-full p-5 bg-neutral-50 dark:bg-neutral-900 border border-neutral-100 dark:border-white/5 rounded-2xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 dark:text-white"
                />
              </div>
              <div>
                <label className="text-xs font-bold uppercase tracking-widest text-neutral-400 block mb-2">Primary Crops</label>
                <div className="flex flex-wrap gap-2 mb-4">
                  {profile.cropsGrown.map(c => (
                    <span key={c} className="bg-emerald-100 text-emerald-700 px-4 py-2 rounded-full text-sm font-bold flex items-center gap-2">
                      {c} <X size={14} onClick={() => setProfile({...profile, cropsGrown: profile.cropsGrown.filter(x => x !== c)})} />
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    value={newCrop}
                    onChange={(e) => setNewCrop(e.target.value)}
                    className="flex-1 p-4 bg-neutral-50 dark:bg-neutral-900 border border-neutral-100 dark:border-white/5 rounded-2xl dark:text-white"
                    placeholder="Add crop..."
                  />
                  <button 
                    onClick={() => { if(newCrop) { setProfile({...profile, cropsGrown: [...profile.cropsGrown, newCrop]}); setNewCrop(""); } }}
                    className="bg-emerald-600 text-white px-6 rounded-2xl font-bold"
                  >
                    Add
                  </button>
                </div>
              </div>
              <button 
                onClick={() => {
                  setActiveTab("dashboard");
                  handleSaveProfile(profile);
                }}
                className="w-full py-5 bg-emerald-600 text-white rounded-2xl font-bold active:scale-95 transition-transform"
              >
                Complete Setup
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  if (activeTab === "onboarding") return renderOnboarding();

  return (
    <ErrorBoundary>
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-black text-neutral-900 dark:text-white font-sans pb-24 transition-colors">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 dark:bg-black/80 backdrop-blur-md border-b border-black/5 dark:border-white/5 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white shadow-lg">
            <Leaf size={24} />
          </div>
          <h1 className="text-lg font-bold tracking-tight">AgroPulse</h1>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="p-2 text-neutral-400 hover:text-neutral-600 dark:hover:text-white transition-colors"
          >
            {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <div className="w-8 h-8 rounded-full bg-neutral-200 overflow-hidden border border-black/5">
            <img src="https://picsum.photos/seed/farmer/100/100" alt="User" referrerPolicy="no-referrer" />
          </div>
        </div>
      </header>

      <main className="px-6 pt-6 space-y-6 max-w-2xl mx-auto">
        {renderContent()}
      </main>

      {/* Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white/80 dark:bg-black/80 backdrop-blur-xl border-t border-black/5 dark:border-white/5 px-4 py-4 flex justify-between items-center z-50">
        <button onClick={() => setActiveTab('dashboard')} className={cn("flex flex-col items-center gap-1 transition-colors", activeTab === 'dashboard' ? 'text-emerald-600' : 'text-neutral-400')}>
          <BarChart3 size={20} />
          <span className="text-[8px] font-bold uppercase tracking-widest">Home</span>
        </button>
        <button onClick={() => setActiveTab('market')} className={cn("flex flex-col items-center gap-1 transition-colors", activeTab === 'market' ? 'text-emerald-600' : 'text-neutral-400')}>
          <TrendingUp size={20} />
          <span className="text-[8px] font-bold uppercase tracking-widest">Market</span>
        </button>
        <div className="relative -top-8">
          <button onClick={() => setActiveTab('disease')} className="w-14 h-14 bg-emerald-600 rounded-full flex items-center justify-center text-white shadow-xl border-4 border-white dark:border-neutral-900 active:scale-90 transition-transform">
            <Camera size={24} />
          </button>
        </div>
        <button onClick={() => setActiveTab('weather')} className={cn("flex flex-col items-center gap-1 transition-colors", activeTab === 'weather' ? 'text-emerald-600' : 'text-neutral-400')}>
          <CloudSun size={20} />
          <span className="text-[8px] font-bold uppercase tracking-widest">Weather</span>
        </button>
        <button onClick={() => setActiveTab('pest')} className={cn("flex flex-col items-center gap-1 transition-colors", activeTab === 'pest' ? 'text-emerald-600' : 'text-neutral-400')}>
          <Bug size={20} />
          <span className="text-[8px] font-bold uppercase tracking-widest">Pests</span>
        </button>
        <button onClick={() => setActiveTab('chat')} className={cn("flex flex-col items-center gap-1 transition-colors", activeTab === 'chat' ? 'text-emerald-600' : 'text-neutral-400')}>
          <MessageSquare size={20} />
          <span className="text-[8px] font-bold uppercase tracking-widest">Chat</span>
        </button>
        <button onClick={() => setActiveTab('profile')} className={cn("flex flex-col items-center gap-1 transition-colors", activeTab === 'profile' ? 'text-emerald-600' : 'text-neutral-400')}>
          <User size={20} />
          <span className="text-[8px] font-bold uppercase tracking-widest">Profile</span>
        </button>
      </nav>

      {/* Overlays */}
      <AnimatePresence>
        {isScanning && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[100] bg-black flex flex-col">
            <video ref={videoRef} className="flex-1 object-cover" playsInline muted />
            <div className="absolute inset-0 border-[40px] border-black/40 pointer-events-none">
              <div className="w-full h-full border-2 border-emerald-500/50 rounded-3xl relative overflow-hidden">
                <motion.div animate={{ top: ['0%', '100%', '0%'] }} transition={{ duration: 3, repeat: Infinity, ease: "linear" }} className="absolute left-0 right-0 h-1 bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.8)]" />
              </div>
            </div>
            <div className="p-8 bg-black text-white text-center">
              <h3 className="text-xl font-bold mb-2">Analyzing Crop...</h3>
              <button onClick={() => setIsScanning(false)} className="mt-6 w-full py-4 bg-neutral-800 rounded-2xl font-bold">Cancel</button>
            </div>
          </motion.div>
        )}

        {scanResult && (
          <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} className="fixed inset-0 z-[110] bg-black/60 backdrop-blur-sm flex items-end">
            <div className="bg-white dark:bg-neutral-900 w-full rounded-t-[40px] p-8 max-h-[90vh] overflow-y-auto">
              <div className="w-12 h-1.5 bg-neutral-200 dark:bg-neutral-800 rounded-full mx-auto mb-8" onClick={() => setScanResult(null)}></div>
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 text-red-600 rounded-2xl flex items-center justify-center"><AlertCircle size={32} /></div>
                <div>
                  <h3 className="text-2xl font-bold">{scanResult.disease}</h3>
                  <p className="text-emerald-600 font-bold">{scanResult.confidence}% Confidence</p>
                </div>
              </div>
              <div className="space-y-6">
                <div><h4 className="text-xs font-bold uppercase tracking-widest text-neutral-400 mb-2">Diagnosis</h4><p className="text-neutral-600 dark:text-neutral-400 leading-relaxed">{scanResult.description}</p></div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-2xl border border-emerald-100 dark:border-emerald-900/30">
                    <h4 className="text-xs font-bold uppercase tracking-widest text-emerald-700 dark:text-emerald-400 mb-3">Treatment</h4>
                    <ul className="space-y-2">{scanResult.treatment.map((t: string, i: number) => (<li key={i} className="text-xs text-emerald-900 dark:text-emerald-200 flex items-start gap-2"><span className="mt-1 w-1 h-1 bg-emerald-500 rounded-full flex-shrink-0"></span>{t}</li>))}</ul>
                  </div>
                  <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-2xl border border-blue-100 dark:border-blue-900/30">
                    <h4 className="text-xs font-bold uppercase tracking-widest text-blue-700 dark:text-blue-400 mb-3">Prevention</h4>
                    <ul className="space-y-2">{scanResult.prevention.map((p: string, i: number) => (<li key={i} className="text-xs text-blue-900 dark:text-blue-200 flex items-start gap-2"><span className="mt-1 w-1 h-1 bg-blue-500 rounded-full flex-shrink-0"></span>{p}</li>))}</ul>
                  </div>
                </div>
                <button onClick={() => setScanResult(null)} className="w-full py-5 bg-emerald-600 text-white rounded-2xl font-bold shadow-lg shadow-emerald-200">Done</button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
    </ErrorBoundary>
  );
}
