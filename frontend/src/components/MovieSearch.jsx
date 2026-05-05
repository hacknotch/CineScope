import React, { useState } from 'react';
import axios from 'axios';
import { Search, Loader2, Star, User, Quote } from 'lucide-react';

const API_URL = "http://localhost:8000/analyze-movie";

const MovieSearch = () => {
  const [movieName, setMovieName] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSearch = async () => {
    if (!movieName.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);
    
    try {
      const response = await axios.post(API_URL, { movie_name: movieName });
      setResult(response.data);
    } catch (err) {
      setError("Movie not found or analysis failed. Try a different title.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Search Input */}
      <div className="flex gap-2">
        <input
          type="text"
          value={movieName}
          onChange={(e) => setMovieName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          placeholder="Enter movie name (e.g. The Dark Knight)"
          className="w-full bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-indigo-500 transition-colors duration-200"
        />
        <button
          onClick={handleSearch}
          disabled={loading || !movieName.trim()}
          className="bg-indigo-500 hover:bg-indigo-600 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold px-6 rounded-xl transition-all flex items-center gap-2 shrink-0"
        >
          {loading ? <Loader2 size={18} className="animate-spin" /> : <Search size={18} />}
          <span>Search</span>
        </button>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl text-sm">
          {error}
        </div>
      )}

      {result && (
        <div className="space-y-4">
          {/* MOVIE HEADER CARD */}
          <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl p-6 flex gap-6">
            {result.movie.poster_url ? (
              <img 
                src={result.movie.poster_url} 
                alt={result.movie.title} 
                className="w-24 h-36 rounded-xl object-cover shadow-lg shrink-0"
              />
            ) : (
              <div className="w-24 h-36 rounded-xl bg-gray-800 flex items-center justify-center shrink-0">
                <span className="text-gray-600 text-[10px]">No Poster</span>
              </div>
            )}
            <div className="flex flex-col justify-center">
              <h2 className="text-white text-xl font-bold">{result.movie.title}</h2>
              <p className="text-gray-500 text-sm font-medium">{result.movie.year}</p>
              <p className="text-gray-400 text-xs line-clamp-3 mt-2 leading-relaxed">
                {result.movie.overview}
              </p>
              <div className="flex items-center gap-1.5 mt-3 text-amber-400 text-sm font-bold">
                <Star size={14} fill="currentColor" />
                <span>{result.movie.rating}/10</span>
              </div>
            </div>
          </div>

          {/* SENTIMENT SUMMARY CARD */}
          <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl p-6">
            <div className="flex justify-between items-center mb-6">
              <span className="text-gray-400 uppercase tracking-widest text-[10px] font-black">AI Sentiment Analysis</span>
              <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase border ${
                result.overall_sentiment === 'POSITIVE' 
                ? 'bg-green-950/30 text-green-400 border-green-900/50' 
                : 'bg-red-950/30 text-red-400 border-red-900/50'
              }`}>
                {result.overall_sentiment}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <StatBox number={result.stats.reviews_analyzed} label="Reviews Analyzed" />
              <StatBox number={result.stats.sentiment_score} label="Overall Score" />
              <StatBox number={result.stats.positive_count} label="Positive" color="text-[#4ade80]" />
              <StatBox number={result.stats.negative_count} label="Negative" color="text-[#f87171]" />
            </div>
          </div>

          {/* INDIVIDUAL REVIEWS SECTION */}
          <div className="mt-8">
            <div className="mb-4">
              <h3 className="text-gray-400 uppercase tracking-widest text-[10px] font-black">Review Breakdown</h3>
              <p className="text-gray-600 text-[10px] font-medium italic">Each review analyzed individually</p>
            </div>

            <div className="space-y-3">
              {result.reviews.map((rev, idx) => (
                <div key={idx} className="bg-[#111] border border-[#2a2a2a] rounded-xl p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-gray-800 flex items-center justify-center">
                        <User size={12} className="text-gray-500" />
                      </div>
                      <span className="text-gray-300 text-sm font-bold">{rev.author}</span>
                    </div>
                    <div className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase ${
                      rev.sentiment === 'POSITIVE' 
                      ? 'bg-[#14532d] text-[#4ade80]' 
                      : 'bg-[#450a0a] text-[#f87171]'
                    }`}>
                      {rev.sentiment}
                    </div>
                  </div>
                  
                  <div className="space-y-1">
                    <p className="text-gray-600 text-[10px] font-bold">CONFIDENCE: {(rev.confidence * 100).toFixed(0)}%</p>
                    <div className="w-full bg-gray-800 h-1 rounded-full overflow-hidden">
                      <div 
                        className={`h-full ${rev.sentiment === 'POSITIVE' ? 'bg-green-400' : 'bg-red-400'}`}
                        style={{ width: `${rev.confidence * 100}%` }}
                      />
                    </div>
                  </div>

                  <p className="text-gray-500 text-xs mt-3 leading-relaxed italic flex gap-2">
                    <Quote size={12} className="shrink-0 opacity-20" />
                    {rev.content.slice(0, 150)}...
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const StatBox = ({ number, label, color = "text-white" }) => (
  <div className="bg-[#111] border border-[#2a2a2a]/50 rounded-xl p-4 text-center">
    <div className={`text-2xl font-black tracking-tighter ${color}`}>{number}</div>
    <div className="text-gray-600 text-[9px] font-bold uppercase tracking-wider mt-1">{label}</div>
  </div>
);

export default MovieSearch;
