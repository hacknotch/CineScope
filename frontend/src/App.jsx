import React, { useState } from 'react';
import axios from 'axios';
import { 
  Loader2, 
  Search, 
  AlertTriangle, 
  Activity, 
  CheckCircle2, 
  Siren,
  BarChart2,
  Smile,
  Frown,
  Info
} from 'lucide-react';
import ModeToggle from './components/ModeToggle';
import MovieSearch from './components/MovieSearch';

const API_URL = "http://localhost:8000/analyze";

// --- Components (Defined in one file as requested) ---

const Navbar = () => (
  <nav className="border-b border-gray-800 pb-4 mb-8">
    <h1 className="text-white text-2xl font-bold tracking-tight">CineScope</h1>
    <p className="text-gray-500 text-sm font-medium">Powered by DistilBERT</p>
  </nav>
);

const ReviewInput = ({ review, setReview, onAnalyze, loading }) => {
  const words = review.trim().split(/\s+/).filter(Boolean).length;
  
  return (
    <div className="space-y-4 mb-10">
      <div className="relative group">
        <textarea
          value={review}
          onChange={(e) => setReview(e.target.value)}
          placeholder="Paste your movie review here..."
          className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-4 text-white text-sm min-h-[140px] focus:outline-none focus:border-indigo-500 transition-colors duration-200 resize-none placeholder-gray-600"
        />
        <div className="absolute bottom-4 right-4 text-gray-500 text-[10px] font-bold uppercase tracking-wider">
          {words} words
        </div>
      </div>

      <div className="flex flex-col gap-3">
        {words > 0 && words < 10 && (
          <div className="flex items-center gap-2 text-amber-400 text-xs font-medium animate-pulse">
            <AlertTriangle size={14} />
            <span>Short reviews may yield less accurate sentiment vectors.</span>
          </div>
        )}

        <button
          onClick={onAnalyze}
          disabled={loading || !review.trim()}
          className="w-full bg-indigo-500 hover:bg-indigo-600 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold py-3.5 px-6 rounded-lg transition-all flex items-center justify-center gap-2 active:scale-[0.98]"
        >
          {loading ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              <span>Analyzing Patterns...</span>
            </>
          ) : (
            <>
              <Search size={18} />
              <span>Analyze Sentiment</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};

const LoadingSkeleton = () => (
  <div className="space-y-6 animate-pulse">
    <div className="h-48 bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl"></div>
    <div className="h-40 bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl"></div>
  </div>
);

const ErrorBanner = ({ error }) => (
  <div className="bg-rose-950/30 border border-rose-900/50 text-rose-400 p-4 rounded-xl mb-8 flex items-center gap-3 text-sm">
    <Siren size={18} />
    {error}
  </div>
);

const ResultCard = ({ result }) => {
  const isPositive = result.sentiment === 'POSITIVE';
  
  return (
    <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl p-6 mb-6 shadow-2xl">
      <div className="flex justify-between items-center mb-6">
        <span className="text-gray-400 text-[10px] uppercase tracking-widest font-black">Overall Sentiment</span>
        <div className="flex items-center gap-1.5 text-gray-500 text-[10px] font-bold">
          <Activity size={12} /> {(result.processing_time * 1000).toFixed(0)}ms
        </div>
      </div>

      <div className="flex flex-col items-center mb-8">
        <div className={`flex items-center gap-2 px-4 py-1 rounded-full border text-[11px] font-black uppercase mb-4 ${
          isPositive ? 'bg-emerald-950/40 text-emerald-400 border-emerald-800/50' : 'bg-rose-950/40 text-rose-400 border-rose-800/50'
        }`}>
          {isPositive ? <Smile size={14} /> : <Frown size={14} />}
          {result.sentiment}
        </div>
        <h2 className="text-white text-6xl font-black tracking-tighter leading-none mb-1">
          {(result.confidence * 100).toFixed(0)}<span className="text-indigo-500">%</span>
        </h2>
        <p className="text-gray-600 text-[10px] uppercase tracking-[0.2em] font-bold">Model Confidence</p>
      </div>

      {/* Progress Bars */}
      <div className="space-y-5 border-t border-gray-800 pt-6">
        <div className="space-y-1.5">
          <div className="flex justify-between text-[11px] text-gray-400 font-bold uppercase tracking-wide">
            <span>Positive Scale</span>
            <span className={isPositive ? 'text-emerald-400' : ''}>
              {isPositive ? (result.confidence * 100).toFixed(0) : ((1 - result.confidence) * 100).toFixed(0)}%
            </span>
          </div>
          <div className="w-full bg-gray-800/50 h-2 rounded-full overflow-hidden">
            <div 
              className="bg-emerald-400 h-full transition-all duration-1000 ease-out"
              style={{ width: `${isPositive ? result.confidence * 100 : (1 - result.confidence) * 100}%` }}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-[11px] text-gray-400 font-bold uppercase tracking-wide">
            <span>Negative Scale</span>
            <span className={!isPositive ? 'text-rose-400' : ''}>
              {!isPositive ? (result.confidence * 100).toFixed(0) : ((1 - result.confidence) * 100).toFixed(0)}%
            </span>
          </div>
          <div className="w-full bg-gray-800/50 h-2 rounded-full overflow-hidden">
            <div 
              className="bg-rose-400 h-full transition-all duration-1000 ease-out"
              style={{ width: `${!isPositive ? result.confidence * 100 : (1 - result.confidence) * 100}%` }}
            />
          </div>
        </div>
      </div>
      
      {/* Insight Pills */}
      {(result.is_sarcastic || result.is_mixed) && (
        <div className="flex flex-wrap gap-2 mt-8 pt-6 border-t border-gray-800/50">
          {result.is_sarcastic && (
            <div className="bg-amber-950/20 border border-amber-900/30 text-amber-500 rounded-full px-3 py-1 text-[9px] font-black uppercase tracking-wider flex items-center gap-1.5">
              <CheckCircle2 size={10} /> Sarcasm Detected
            </div>
          )}
          {result.is_mixed && (
            <div className="bg-blue-950/20 border border-blue-900/30 text-blue-400 rounded-full px-3 py-1 text-[9px] font-black uppercase tracking-wider flex items-center gap-1.5">
              <Info size={10} /> Mixed Sentiment
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const AspectCard = ({ aspects }) => {
  const aspectConfig = {
    Acting: { color: 'bg-blue-400' },
    Direction: { color: 'bg-purple-400' },
    Story: { color: 'bg-emerald-400' },
    Music: { color: 'bg-amber-400' },
    Visuals: { color: 'bg-rose-400' }
  };

  const validAspects = Object.entries(aspects).filter(([_, score]) => score !== null);

  return (
    <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl p-6 shadow-xl">
      <div className="flex items-center gap-2 mb-6">
        <BarChart2 size={16} className="text-indigo-400" />
        <span className="text-gray-400 text-[10px] uppercase tracking-widest font-black">Aspect Analysis</span>
      </div>

      <div className="space-y-6">
        {validAspects.length > 0 ? (
          validAspects.map(([name, score]) => (
            <div key={name} className="flex items-center gap-4">
              <span className="text-gray-300 text-[13px] w-20 shrink-0 font-bold">{name}</span>
              <div className="flex-1 bg-gray-800/50 h-1.5 rounded-full overflow-hidden">
                <div 
                  className={`${aspectConfig[name]?.color || 'bg-indigo-400'} h-full transition-all duration-1000 ease-out`}
                  style={{ width: `${score}%` }}
                />
              </div>
              <span className="text-gray-500 text-[11px] font-mono w-10 text-right">{score}%</span>
            </div>
          ))
        ) : (
          <div className="text-center py-4">
            <p className="text-gray-600 text-xs italic">No specific aspects extracted from this review context.</p>
          </div>
        )}
      </div>
    </div>
  );
};

const Footer = () => (
  <footer className="mt-16 pt-8 border-t border-gray-800 flex flex-col items-center gap-2 opacity-50">
    <p className="text-gray-400 text-[10px] uppercase tracking-[0.3em] font-black">© 2026 Movie Sentiment AI</p>
    <div className="flex items-center gap-3 text-[9px] text-gray-600 font-bold">
      <span>DISTILBERT-V1</span>
      <div className="w-1 h-1 bg-gray-800 rounded-full" />
      <span>FASTAPI</span>
      <div className="w-1 h-1 bg-gray-800 rounded-full" />
      <span>REACT</span>
    </div>
  </footer>
);

// --- Main App ---

export default function App() {
  const [mode, setMode] = useState('review'); // 'review' or 'movie'
  const [review, setReview] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const analyzeSentiment = async () => {
    if (!review.trim()) return;
    
    setLoading(true);
    setResult(null);
    setError(null);
    
    try {
      const response = await axios.post(API_URL, { text: review });
      setResult(response.data);
    } catch (err) {
      setError("Analysis Engine Offline. Please ensure the FastAPI backend is running on port 8000.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0f0f0f] text-white selection:bg-indigo-500/30 selection:text-white font-sans">
      <div className="max-w-2xl mx-auto px-6 py-12 flex flex-col min-h-screen">
        <Navbar />
        
        <ModeToggle mode={mode} setMode={setMode} />

        {mode === 'review' ? (
          <>
            <ReviewInput 
              review={review} 
              setReview={setReview} 
              onAnalyze={analyzeSentiment} 
              loading={loading} 
            />
            
            {loading && <LoadingSkeleton />}
            {error && <ErrorBanner error={error} />}
            
            {result && (
              <div className="space-y-6">
                <ResultCard result={result} />
                <AspectCard aspects={result.aspects} />
              </div>
            )}
          </>
        ) : (
          <MovieSearch />
        )}
        
        <div className="mt-auto">
          <Footer />
        </div>
      </div>
    </div>
  );
}
