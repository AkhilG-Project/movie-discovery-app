import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Star, X, Heart, Play, TrendingUp, Calendar, Zap, ExternalLink } from 'lucide-react';

// --- CONFIGURATION ---
const API_KEY = '';// API details 
const BASE_URL = 'https://api.themoviedb.org/3';
const IMAGE_BASE = 'https://image.tmdb.org/t/p/w1280';

const CATEGORIES = [
  { id: 'now_playing', label: 'Now Playing', icon: Zap },
  { id: 'popular', label: 'Trending', icon: TrendingUp },
  { id: 'top_rated', label: 'Top Tier', icon: Star },
  { id: 'upcoming', label: 'Incoming', icon: Calendar },
  { id: 'watchlist', label: 'My Vault', icon: Heart },
];

export default function App() {
  const [movies, setMovies] = useState([]);
  const [category, setCategory] = useState('now_playing');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [watchlist, setWatchlist] = useState(() => JSON.parse(localStorage.getItem('watchlist') || '[]'));

  useEffect(() => {
  // If we are looking at the Vault, don't fetch from API
  if (category === 'watchlist' && !searchQuery) {
    setMovies(watchlist);
    return;
  }

  const url = searchQuery 
    ? `${BASE_URL}/search/movie?api_key=${API_KEY}&query=${searchQuery}`
    : `${BASE_URL}/movie/${category}?api_key=${API_KEY}&language=en-US&page=1`;
  
  fetch(url)
    .then(res => res.json())
    .then(data => setMovies(data.results || []))
    .catch(err => console.error("Database Link Severed:", err));
}, [category, searchQuery, watchlist]); // Added watchlist to dependency

  useEffect(() => {
    localStorage.setItem('watchlist', JSON.stringify(watchlist));
  }, [watchlist]);

  const handleMovieSelect = async (movie) => {
    try {
      const res = await fetch(`${BASE_URL}/movie/${movie.id}/videos?api_key=${API_KEY}`);
      const data = await res.json();
      const trailer = data.results?.find(v => v.type === 'Trailer' && v.site === 'YouTube');
      setSelectedMovie({ ...movie, trailerKey: trailer?.key });
    } catch (err) {
      setSelectedMovie(movie);
    }
  };

  const toggleWatchlist = (movie, e) => {
    e.stopPropagation();
    const exists = watchlist.find(m => m.id === movie.id);
    setWatchlist(exists ? watchlist.filter(m => m.id !== movie.id) : [...watchlist, movie]);
  };

  return (
    <div className="min-h-screen">
      {/* NAVIGATION */}
      <nav className="sticky top-0 z-40 bg-dark/95 backdrop-blur-md border-b border-matrix/20 p-4 md:p-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <h1 className="text-2xl md:text-3xl font-black text-matrix matrix-glow tracking-tighter uppercase">
            MOVIE-DATABASE APP
          </h1>
          <div className="relative w-full md:w-96">
            <input 
              type="text" placeholder="Querying Database..." value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-900/40 border border-matrix/30 rounded py-2 px-10 text-matrix focus:outline-none focus:border-matrix placeholder:text-matrix/20 text-sm"
            />
            <Search className="absolute left-3 top-2.5 text-matrix/50" size={16} />
          </div>
        </div>
        <div className="flex justify-center gap-2 md:gap-4 mt-6 overflow-x-auto pb-2 no-scrollbar">
          {CATEGORIES.map(cat => (
            <button 
              key={cat.id} onClick={() => {setCategory(cat.id); setSearchQuery('');}}
              className={`flex items-center gap-2 px-4 py-2 rounded border text-[9px] font-bold uppercase tracking-widest whitespace-nowrap transition-all ${
                category === cat.id && !searchQuery ? 'bg-matrix text-dark border-matrix' : 'text-matrix/40 border-matrix/10 hover:border-matrix'
              }`}
            >
              <cat.icon size={10} /> {cat.label}
            </button>
          ))}
        </div>
      </nav>

      {/* MAIN GRID */}
      <main className="max-w-7xl mx-auto p-4 md:p-8 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-8">
        {movies.map(movie => (
          <motion.div 
            key={movie.id} layoutId={`card-${movie.id}`} onClick={() => handleMovieSelect(movie)}
            whileHover={{ y: -5 }}
            className="relative cursor-pointer group bg-slate-900 border border-matrix/10 rounded-sm overflow-hidden aspect-[2/3]"
          >
            <img 
              src={movie.poster_path ? `https://image.tmdb.org/t/p/w500${movie.poster_path}` : 'https://via.placeholder.com/500x750'} 
              className="w-full h-full object-cover group-hover:opacity-20 transition-all duration-500" 
              alt={movie.title}
            />
            <div className="absolute inset-0 p-4 flex flex-col justify-end opacity-0 group-hover:opacity-100 transition-all">
              <h3 className="text-matrix font-bold text-[10px] mb-2 uppercase leading-tight">{movie.title}</h3>
              <div className="flex justify-between items-center">
                <span className="text-[9px] text-matrix flex items-center gap-1"><Star size={8} className="fill-matrix" /> {movie.vote_average.toFixed(1)}</span>
                <Heart size={16} onClick={(e) => toggleWatchlist(movie, e)} className={watchlist.some(m => m.id === movie.id) ? 'fill-matrix text-matrix' : 'text-matrix/40'} />
              </div>
            </div>
          </motion.div>
        ))}
      </main>

      {/* MODAL SYSTEM */}
      <AnimatePresence>
        {selectedMovie && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-2 md:p-6 bg-black/90 backdrop-blur-md"
            onClick={() => setSelectedMovie(null)}
          >
            <motion.div 
              layoutId={`card-${selectedMovie.id}`}
              className="bg-slate-950 border border-matrix/30 max-w-5xl w-full max-h-[95vh] overflow-y-auto rounded-sm relative shadow-[0_0_100px_rgba(0,255,65,0.05)]"
              onClick={e => e.stopPropagation()}
            >
              {/* VIDEO HEADER */}
              <div className="relative aspect-video bg-black w-full">
                {selectedMovie.trailerKey ? (
                  <iframe
                    className="w-full h-full"
                    src={`https://www.youtube-nocookie.com/embed/${selectedMovie.trailerKey}?autoplay=1&modestbranding=1`}
                    title="Trailer"
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  ></iframe>
                ) : (
                  <div className="w-full h-full relative">
                    <img src={`${IMAGE_BASE}${selectedMovie.backdrop_path || selectedMovie.poster_path}`} className="w-full h-full object-cover opacity-50" alt="backdrop" />
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-gradient-to-t from-slate-950">
                      <span className="text-matrix/40 text-[10px] uppercase tracking-[0.5em] border border-matrix/10 p-4">
                        Video Restricted // Age-Gate Detected
                      </span>
                      <a 
                        href={`https://www.youtube.com/results?search_query=${selectedMovie.title}+trailer`}
                        target="_blank" rel="noreferrer"
                        className="flex items-center gap-2 text-matrix text-[10px] uppercase font-bold border border-matrix p-2 hover:bg-matrix hover:text-dark transition-all"
                      >
                        <ExternalLink size={12} /> Bypass to YouTube
                      </a>
                    </div>
                  </div>
                )}
                {/* CLOSE BUTTON - STICKY TOP RIGHT */}
                <button 
                  onClick={() => setSelectedMovie(null)} 
                  className="absolute top-4 right-4 text-matrix z-50 bg-dark/80 p-2 rounded-full border border-matrix/20 hover:bg-matrix hover:text-dark transition-all"
                >
                  <X size={20}/>
                </button>
              </div>

              {/* DETAILS */}
              <div className="p-6 md:p-12">
                <div className="flex flex-col md:flex-row justify-between items-start gap-6 mb-8">
                  <div className="flex-1">
                    <h2 className="text-2xl md:text-5xl font-black text-matrix matrix-glow uppercase leading-none mb-4">{selectedMovie.title}</h2>
                    <div className="flex flex-wrap gap-4 text-[9px] uppercase tracking-widest text-matrix/60">
                      <span>Rating: {selectedMovie.vote_average.toFixed(1)} / 10</span>
                      <span>Release: {selectedMovie.release_date}</span>
                      <span>ID: {selectedMovie.id}</span>
                    </div>
                  </div>
                  <button 
                    onClick={(e) => toggleWatchlist(selectedMovie, e)}
                    className={`p-4 border ${watchlist.some(m => m.id === selectedMovie.id) ? 'bg-matrix text-dark' : 'border-matrix/20 text-matrix'} transition-all`}
                  >
                    <Heart size={20} className={watchlist.some(m => m.id === selectedMovie.id) ? 'fill-current' : ''} />
                  </button>
                </div>
                
                <p className="text-slate-400 text-sm md:text-base leading-relaxed mb-10 max-w-3xl border-l-2 border-matrix/20 pl-6">
                  {selectedMovie.overview || "Encrypted overview not found in database."}
                </p>
                
                <div className="flex flex-wrap gap-4">
                  <button className="bg-matrix text-dark px-10 py-3 rounded-none font-black text-[10px] uppercase tracking-tighter hover:shadow-[0_0_30px_rgba(0,255,65,0.4)] transition-all">
                    Initialize Stream
                  </button>
                  <button className="border border-matrix/20 text-matrix/40 px-10 py-3 rounded-none font-bold text-[10px] uppercase tracking-tighter hover:border-matrix hover:text-matrix transition-all">
                    System Diagnostic
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FOOTER */}
      <footer className="mt-20 py-16 flex flex-col items-center border-t border-matrix/5">
        <div className="text-matrix/10 text-[8px] tracking-[1em] uppercase mb-4">Core_System_Online // Protocol_4.0</div>
        <div className="text-xl font-bold text-matrix/60 tracking-tighter italic">
          &lt; Akhil Project /&gt;
        </div>
      </footer>
    </div>
  );
}