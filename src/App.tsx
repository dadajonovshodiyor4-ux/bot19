import { useState, useEffect } from "react";
import { Movie } from "./types";
import MovieCard from "./components/MovieCard";
import MovieDetailModal from "./components/MovieDetailModal";
import AIAutoAddPanel from "./components/AIAutoAddPanel";
import ManualAddPanel from "./components/ManualAddPanel";
import ChannelSettingsPanel from "./components/ChannelSettingsPanel";
import StatsPanel from "./components/StatsPanel";
import {
  Film,
  Sparkles,
  Heart,
  BarChart3,
  Search,
  Wifi,
  Battery,
  MoreVertical,
  ChevronLeft,
  X,
  Smartphone,
  RefreshCw,
  TrendingUp,
  Info,
  PlusCircle,
  User,
  ShieldAlert,
  Download,
  Settings
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedGenre, setSelectedGenre] = useState<string>("Barchasi");
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [activeTab, setActiveTab] = useState<"movies" | "admin-panel" | "favorites" | "stats">("movies");
  const [adminSubTab, setAdminSubTab] = useState<"ai" | "manual" | "config">("ai");
  const [userRole, setUserRole] = useState<"admin" | "user">("admin");
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [showTelegramFrame, setShowTelegramFrame] = useState<boolean>(true);
  const [currentTime, setCurrentTime] = useState<string>("10:24");
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [showMenu, setShowMenu] = useState<boolean>(false);
  const [showAboutModal, setShowAboutModal] = useState<boolean>(false);

  // Fetch movies on mount
  useEffect(() => {
    fetchMovies();
    
    // Load favorites from local storage
    const storedFavs = localStorage.getItem("tg-kino-favorites");
    if (storedFavs) {
      try {
        setFavorites(JSON.parse(storedFavs));
      } catch (e) {
        console.error(e);
      }
    }

    // Set phone frame clock
    const updateTime = () => {
      const now = new Date();
      const hrs = now.getHours().toString().padStart(2, "0");
      const mins = now.getMinutes().toString().padStart(2, "0");
      setCurrentTime(`${hrs}:${mins}`);
    };
    updateTime();
    const clockInterval = setInterval(updateTime, 60000);

    return () => clearInterval(clockInterval);
  }, []);

  const fetchMovies = async () => {
    setIsRefreshing(true);
    try {
      const response = await fetch("/api/movies");
      if (response.ok) {
        const data = await response.json();
        setMovies(data);
      }
    } catch (error) {
      console.error("Kinolarni yuklashda xatolik:", error);
    } finally {
      setIsRefreshing(false);
    }
  };

  // Sync favorites back to localStorage
  const toggleFavorite = (movieId: string) => {
    let updated: string[];
    if (favorites.includes(movieId)) {
      updated = favorites.filter((id) => id !== movieId);
    } else {
      updated = [...favorites, movieId];
    }
    setFavorites(updated);
    localStorage.setItem("tg-kino-favorites", JSON.stringify(updated));
  };

  // Delete movie handler
  const deleteMovie = async (movieId: string) => {
    try {
      const response = await fetch("/api/movies/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: movieId }),
      });
      if (response.ok) {
        setMovies((prev) => prev.filter((m) => m.id !== movieId));
        // Also remove from favorites if favorited
        if (favorites.includes(movieId)) {
          toggleFavorite(movieId);
        }
      } else {
        const errData = await response.json();
        console.error(errData.error || "O'chirishda xatolik yuz berdi");
      }
    } catch (error) {
      console.error("O'chirishda xatolik:", error);
    }
  };

  // Update movie quality handler
  const updateMovieQuality = async (movieId: string, newQuality: string) => {
    try {
      const response = await fetch("/api/movies/update-quality", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: movieId, quality: newQuality }),
      });
      if (response.ok) {
        setMovies((prev) =>
          prev.map((m) => (m.id === movieId ? { ...m, quality: newQuality } : m))
        );
        setSelectedMovie((prev) =>
          prev && prev.id === movieId ? { ...prev, quality: newQuality } : prev
        );
      }
    } catch (error) {
      console.error("Sifatni yangilashda xatolik:", error);
    }
  };

  // Called when AIAutoAddPanel adds movies
  const handleMoviesAdded = (newMovies: Movie[]) => {
    setMovies((prev) => [...newMovies, ...prev]);
  };

  // Re-fetch after DB reset
  const handleResetDatabase = () => {
    fetchMovies();
  };

  // Increment view count when watched
  const handleWatch = async (movieId: string) => {
    try {
      const response = await fetch("/api/movies/watch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: movieId }),
      });
      if (response.ok) {
        setMovies((prev) =>
          prev.map((m) => (m.id === movieId ? { ...m, views: (m.views || 0) + 1 } : m))
        );
        setSelectedMovie((prev) =>
          prev && prev.id === movieId ? { ...prev, views: (prev.views || 0) + 1 } : prev
        );
      }
    } catch (error) {
      console.error("Ko'rishlarni yangilashda xatolik:", error);
    }
  };

  // Filter movies based on category chips and search input query
  const filteredMovies = movies.filter((movie) => {
    const matchesGenre =
      selectedGenre === "Barchasi" ||
      movie.genres.some((g) => g.toLowerCase() === selectedGenre.toLowerCase());
    const matchesSearch =
      movie.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      movie.originalTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      movie.genres.some((g) => g.toLowerCase().includes(searchQuery.toLowerCase())) ||
      movie.year.toString().includes(searchQuery);
    return matchesGenre && matchesSearch;
  });

  const favoriteMovies = movies.filter((movie) => favorites.includes(movie.id));

  // Extracted unique genres from currently loaded database to build category chips
  const allGenresSet = new Set<string>();
  movies.forEach((m) => {
    m.genres.forEach((g) => allGenresSet.add(g));
  });
  const uniqueGenres = Array.from(allGenresSet);

  const isDark = theme === "dark";
  const isAdmin = userRole === "admin";

  return (
    <div
      className={`min-h-screen w-full md:py-6 md:px-4 flex flex-col items-center justify-center font-sans relative overflow-hidden transition-colors duration-500 ${
        isDark ? "bg-[#060a16] text-white" : "bg-sky-50/50 text-stone-900"
      }`}
    >
      {/* Animated fluid blobs behind everything like water */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0 select-none">
        <motion.div
          animate={{
            x: [0, 80, -40, 0],
            y: [0, -100, 60, 0],
            scale: [1, 1.2, 0.9, 1],
          }}
          transition={{
            duration: 25,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className={`absolute rounded-full filter blur-[100px] opacity-40 w-[350px] h-[350px] -top-20 -left-20 ${
            isDark ? "bg-cyan-500/20" : "bg-cyan-300/30"
          }`}
        />
        <motion.div
          animate={{
            x: [0, -60, 80, 0],
            y: [0, 100, -80, 0],
            scale: [1, 0.9, 1.15, 1],
          }}
          transition={{
            duration: 30,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className={`absolute rounded-full filter blur-[120px] opacity-35 w-[400px] h-[400px] -bottom-30 -right-20 ${
            isDark ? "bg-blue-600/15" : "bg-sky-300/25"
          }`}
        />
        <motion.div
          animate={{
            x: [0, 40, -50, 0],
            y: [0, 80, -40, 0],
            scale: [1, 1.1, 0.95, 1],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className={`absolute rounded-full filter blur-[90px] opacity-30 w-[300px] h-[300px] top-1/2 left-1/3 -translate-y-1/2 ${
            isDark ? "bg-teal-500/10" : "bg-yellow-400/10"
          }`}
        />
      </div>

      {/* Floating control to hide/show Telegram container frame wrapper - only visible on desktop/tablets */}
      <div className={`hidden md:flex mb-6 flex-col gap-3 max-w-md w-full rounded-none p-4 shadow-2xl border relative z-10 backdrop-blur-xl transition-all ${
        isDark ? "bg-black/45 border-white/10" : "bg-white/60 border-stone-200"
      }`}>
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Smartphone size={14} className="text-[#f5c518]" />
            <span className={`font-sans text-[10px] font-bold uppercase tracking-widest ${isDark ? "text-white/70" : "text-stone-700"}`}>
              TMA Interfeysi
            </span>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className={`rounded-none border px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider cursor-pointer transition-colors ${
                isDark 
                  ? "bg-white/5 border-white/10 text-white/75 hover:text-white hover:bg-white/10" 
                  : "bg-stone-50 border-stone-300 text-stone-700 hover:text-stone-900"
              }`}
            >
              {isDark ? "OQ REJIM (LIGHT)" : "QORA REJIM (DARK)"}
            </button>
            <button
              onClick={() => setShowTelegramFrame(!showTelegramFrame)}
              className="rounded-none bg-[#f5c518] text-black px-2.5 py-1 text-[9px] font-black uppercase tracking-wider hover:bg-white cursor-pointer transition-colors border border-transparent"
            >
              {showTelegramFrame ? "To'liq Ekran" : "TMA Oynasi"}
            </button>
          </div>
        </div>

        {/* Role toggle panel - strictly solves user question 'kino qoshish faqat menga korinadimi' */}
        <div className={`flex justify-between items-center pt-2.5 border-t ${
          isDark ? "border-white/10" : "border-stone-100"
        }`}>
          <div className="flex items-center gap-2">
            {isAdmin ? (
              <ShieldAlert size={14} className="text-[#f5c518]" />
            ) : (
              <User size={14} className={isDark ? "text-white/40" : "text-stone-400"} />
            )}
            <span className={`font-sans text-[10px] font-bold uppercase tracking-widest ${isDark ? "text-white/70" : "text-stone-700"}`}>
              Sizning Rolingiz: <strong className={isAdmin ? "text-[#f5c518]" : ""}>{isAdmin ? "ADMIN (BOT EGASI)" : "FOYDALANUVCHI"}</strong>
            </span>
          </div>
          <button
            onClick={() => {
              const nextRole = userRole === "admin" ? "user" : "admin";
              setUserRole(nextRole);
              if (nextRole === "user" && activeTab === "admin-panel") {
                setActiveTab("movies");
              }
            }}
            className={`rounded-none px-2.5 py-1 text-[9px] font-black uppercase tracking-wider cursor-pointer border transition-all ${
              isAdmin
                ? "bg-red-950/20 text-red-400 border-red-950/50 hover:bg-red-950/40"
                : "bg-emerald-950/20 text-emerald-400 border-emerald-950/50 hover:bg-emerald-950/40"
            }`}
          >
            {isAdmin ? "FOYDALANUVCHI KO'RINISHI" : "ADMIN INTERFEYSI"}
          </button>
        </div>
      </div>

      {/* Main Telegram App View Wrapper Container */}
      <div
        className={`w-full flex flex-col relative transition-all duration-300 ${
          showTelegramFrame
            ? "md:max-w-md md:border-8 md:rounded-none md:shadow-2xl md:overflow-hidden md:aspect-[9/19] md:h-[820px] md:max-h-[92vh] h-[100dvh] max-h-[100dvh]"
            : "md:max-w-md md:shadow-2xl md:max-h-[90vh] h-[100dvh] max-h-[100dvh]"
        } ${
          showTelegramFrame
            ? isDark ? "md:border-white/10 bg-[#060a16] md:bg-[#060a16]/90 text-white" : "md:border-stone-300/85 bg-white md:bg-white/95 text-stone-900"
            : isDark ? "md:border-white/10 bg-[#060a16] md:bg-[#060a16]/90 text-white" : "md:border-stone-200/85 bg-white md:bg-white/95 text-stone-900"
        }`}
      >
        {/* SIMULATED PHONE STATUS BAR (only if phone frame active and on desktop) */}
        {showTelegramFrame && (
          <div className={`hidden md:flex px-6 pt-2 pb-1.5 justify-between items-center text-[10px] font-mono select-none font-bold border-b ${
            isDark ? "bg-black/25 border-white/5 text-white/60" : "bg-white/30 border-stone-200/50 text-stone-600"
          }`}>
            <span>{currentTime}</span>
            <div className="flex items-center gap-1.5">
              <Wifi size={10} />
              <span>5G</span>
              <div className="flex items-center gap-1">
                <span>100%</span>
                <Battery size={12} />
              </div>
            </div>
          </div>
        )}

        {/* TELEGRAM MINI APP HEADER */}
        <div
          className={`px-4 py-3 flex items-center justify-between border-b select-none relative ${
            isDark ? "bg-black/30 border-white/5 text-white" : "bg-white/40 border-stone-200/50 text-stone-900"
          }`}
        >
          <div className="flex items-center gap-3">
            {activeTab !== "movies" ? (
              <button
                onClick={() => setActiveTab("movies")}
                className="hover:bg-white/10 p-1 rounded-none transition-colors cursor-pointer text-[#f5c518]"
              >
                <ChevronLeft size={18} />
              </button>
            ) : (
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#24A1DE] to-[#0088CC] flex items-center justify-center font-bold text-xs text-white">
                KB
              </div>
            )}
            <div>
              <h1 className="font-editorial font-black text-xs uppercase tracking-wider leading-none">
                KinoBot v2.0
              </h1>
              <p className="font-sans text-[8px] text-green-500 uppercase font-semibold tracking-widest mt-1">
                {activeTab === "movies"
                  ? "• Avtomatik yangilanish"
                  : activeTab === "admin-panel"
                  ? "• ADMIN BOSHQARUV PANELI"
                  : activeTab === "favorites"
                  ? "• SEVIMLI KINOLAR"
                  : "• BOT STATISTIKASI"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 relative">
            <button
              onClick={fetchMovies}
              disabled={isRefreshing}
              className={`hover:bg-white/10 p-1.5 rounded-none transition-all cursor-pointer ${
                isRefreshing ? "animate-spin text-[#f5c518]" : isDark ? "text-white/75 hover:text-white" : "text-stone-600 hover:text-stone-900"
              }`}
              title="Yangilash"
            >
              <RefreshCw size={13} />
            </button>
            <button
              onClick={() => setShowMenu(!showMenu)}
              className={`hover:bg-white/10 p-1 rounded-none transition-colors cursor-pointer ${
                showMenu ? "text-[#f5c518]" : isDark ? "text-white/60" : "text-stone-500"
              }`}
              title="Boshqaruv"
            >
              <MoreVertical size={16} />
            </button>

            {/* Dropdown Menu */}
            {showMenu && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowMenu(false)} />
                <div className={`absolute right-0 top-10 w-48 rounded-none border shadow-2xl z-50 p-1 animate-in fade-in slide-in-from-top-2 duration-150 ${
                  isDark ? "bg-[#060a16] border-white/10 text-white" : "bg-white border-stone-200 text-stone-900"
                }`}>
                  <button
                    onClick={() => {
                      setActiveTab("movies");
                      setShowMenu(false);
                    }}
                    className={`w-full text-left px-3 py-2 text-[10px] font-black uppercase tracking-wider flex items-center gap-2 cursor-pointer transition-colors ${
                      activeTab === "movies"
                        ? "bg-[#f5c518] text-black"
                        : isDark
                          ? "hover:bg-white/5 text-white/85"
                          : "hover:bg-stone-100 text-stone-700"
                    }`}
                  >
                    <Film size={12} />
                    <span>Kinolar Ro'yxati</span>
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab("favorites");
                      setShowMenu(false);
                    }}
                    className={`w-full text-left px-3 py-2 text-[10px] font-black uppercase tracking-wider flex items-center gap-2 cursor-pointer transition-colors ${
                      activeTab === "favorites"
                        ? "bg-[#f5c518] text-black"
                        : isDark
                          ? "hover:bg-white/5 text-white/85"
                          : "hover:bg-stone-100 text-stone-700"
                    }`}
                  >
                    <Heart size={12} />
                    <span>Sevimli Kinolar</span>
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab("stats");
                      setShowMenu(false);
                    }}
                    className={`w-full text-left px-3 py-2 text-[10px] font-black uppercase tracking-wider flex items-center gap-2 cursor-pointer transition-colors ${
                      activeTab === "stats"
                        ? "bg-[#f5c518] text-black"
                        : isDark
                          ? "hover:bg-white/5 text-white/85"
                          : "hover:bg-stone-100 text-stone-700"
                    }`}
                  >
                    <BarChart3 size={12} />
                    <span>Statistika</span>
                  </button>
                  {isAdmin && (
                    <button
                      onClick={() => {
                        setActiveTab("admin-panel");
                        setShowMenu(false);
                      }}
                      className={`w-full text-left px-3 py-2 text-[10px] font-black uppercase tracking-wider flex items-center gap-2 cursor-pointer transition-colors ${
                        activeTab === "admin-panel"
                          ? "bg-[#f5c518] text-black"
                          : isDark
                            ? "hover:bg-white/5 text-white/85"
                            : "hover:bg-stone-100 text-stone-700"
                      }`}
                    >
                      <ShieldAlert size={12} />
                      <span>Admin Panel</span>
                    </button>
                  )}
                  <div className={`border-t my-1 ${isDark ? "border-white/5" : "border-stone-150"}`} />
                  <button
                    onClick={() => {
                      setTheme(theme === "dark" ? "light" : "dark");
                      setShowMenu(false);
                    }}
                    className={`w-full text-left px-3 py-2 text-[10px] font-black uppercase tracking-wider flex items-center gap-2 cursor-pointer transition-colors ${
                      isDark ? "hover:bg-white/5 text-white/85" : "hover:bg-stone-100 text-stone-700"
                    }`}
                  >
                    <Smartphone size={12} />
                    <span>{isDark ? "Kunduzgi Rejim" : "Tungi Rejim"}</span>
                  </button>
                  <button
                    onClick={() => {
                      setShowAboutModal(true);
                      setShowMenu(false);
                    }}
                    className={`w-full text-left px-3 py-2 text-[10px] font-black uppercase tracking-wider flex items-center gap-2 cursor-pointer transition-colors ${
                      isDark ? "hover:bg-white/5 text-white/85" : "hover:bg-stone-100 text-stone-700"
                    }`}
                  >
                    <Info size={12} className="text-[#f5c518]" />
                    <span>Bot Haqida</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        {/* CONTENT ZONE */}
        <div className="flex-1 overflow-y-auto px-4 py-4 scrollbar-thin bg-transparent">
          {/* TAB 1: MOVIES LIST VIEW */}
          {activeTab === "movies" && (
            <div className="flex flex-col gap-4">
              {/* Category Search Input Banner */}
              <div className="relative">
                <Search className={`absolute left-3 top-2.5 h-3.5 w-3.5 ${isDark ? "text-white/40" : "text-stone-400"}`} />
                <input
                  type="text"
                  placeholder="KINOLARNI QIDIRISH (JANR, NOM)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={`w-full rounded-none pl-9 pr-8 py-2 font-sans text-[10px] uppercase font-bold tracking-widest border outline-none transition-all ${
                    isDark
                      ? "border-white/10 bg-black/20 focus:bg-black/40 text-white placeholder-white/30 focus:border-[#f5c518]"
                      : "border-stone-200 bg-white/40 focus:bg-white/75 text-stone-900 placeholder-stone-400 focus:border-[#f5c518]"
                  }`}
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className={`absolute right-3 top-2.5 cursor-pointer ${
                      isDark ? "text-white/55 hover:text-white" : "text-stone-500 hover:text-stone-900"
                    }`}
                  >
                    <X size={12} />
                  </button>
                )}
              </div>

              {/* Genre chips horizontal scroller */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 select-none scrollbar-none">
                {["Barchasi", "Fantastika", "Jangari", "Drama", "Triller", "Detektiv", "Komediya"].map((genre) => (
                  <button
                    key={genre}
                    onClick={() => setSelectedGenre(genre)}
                    className={`rounded-none px-3 py-1.5 font-sans text-[9px] font-black uppercase tracking-widest whitespace-nowrap transition-all cursor-pointer border ${
                      selectedGenre === genre
                        ? "bg-[#f5c518] border-[#f5c518] text-black"
                        : isDark
                          ? "bg-white/5 border-white/10 text-white/60 hover:border-white/20 hover:text-white"
                          : "bg-white/45 border-stone-200 text-stone-600 hover:border-stone-400 hover:text-stone-900"
                    }`}
                  >
                    {genre}
                  </button>
                ))}
              </div>

              {/* Seeding helper message when database has only basic movies */}
              {movies.length <= 5 && isAdmin && (
                <div className={`rounded-none border p-4 flex gap-2.5 items-start text-[10px] ${
                  isDark ? "bg-[#f5c518]/5 border-[#f5c518]/30 text-white/80" : "bg-[#f5c518]/10 border-[#f5c518]/40 text-stone-850"
                }`}>
                  <Info size={14} className="shrink-0 mt-0.5 text-[#f5c518]" />
                  <div>
                    <span className={`font-editorial font-black block uppercase tracking-wider ${isDark ? "text-white" : "text-stone-900"}`}>
                      KINO BAZASINI KENGAYTIRISH
                    </span>
                    Kinolar sonini birgina bosishda ko'paytirish uchun pastdagi <strong className="font-black text-[#f5c518] uppercase">"Kino Qo'shish"</strong> bo'limidagi AI yordamchisidan foydalaning!
                  </div>
                </div>
              )}

              {/* Movies Grid */}
              {filteredMovies.length === 0 ? (
                <div className={`text-center py-16 flex flex-col items-center justify-center border border-dashed p-6 ${
                  isDark ? "border-white/10 bg-[#0a0a0a]" : "border-stone-200 bg-white"
                }`}>
                  <Film className={isDark ? "text-white/20 mb-3 animate-pulse" : "text-stone-300 mb-3 animate-pulse"} size={32} />
                  <p className={`font-editorial text-sm font-black uppercase tracking-wider ${isDark ? "text-white" : "text-stone-900"}`}>
                    Kino topilmadi
                  </p>
                  <p className={`mt-1 font-sans text-[10px] max-w-xs leading-normal uppercase tracking-widest ${
                    isDark ? "text-white/40" : "text-stone-500"
                  }`}>
                    Qidiruv so'rovini o'zgartiring yoki Gemini AI yordamida yangi kinolar qo'shing.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3.5">
                  <AnimatePresence mode="popLayout">
                    {filteredMovies.map((movie) => (
                      <MovieCard
                        key={movie.id}
                        movie={movie}
                        onClick={() => setSelectedMovie(movie)}
                        theme={theme}
                      />
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: ADMIN PANEL (AI AUTO-ADD & MANUAL) */}
          {activeTab === "admin-panel" && isAdmin && (
            <div className="flex flex-col gap-5">
              {/* Top Selector pills for Admin Panel Sub-tabs */}
              <div className={`flex rounded-none p-1 border ${
                isDark ? "bg-[#0a0a0a]/50 border-white/10" : "bg-stone-100 border-stone-200"
              }`}>
                <button
                  onClick={() => setAdminSubTab("ai")}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-2 font-sans text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer ${
                    adminSubTab === "ai"
                      ? isDark
                        ? "bg-white text-black font-black"
                        : "bg-[#0d0d0d] text-white font-black"
                      : isDark
                        ? "text-white/50 hover:text-white"
                        : "text-stone-500 hover:text-stone-900"
                  }`}
                >
                  <Sparkles size={11} />
                  <span>🤖 Gemini AI</span>
                </button>
                <button
                  onClick={() => setAdminSubTab("manual")}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-2 font-sans text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer ${
                    adminSubTab === "manual"
                      ? isDark
                        ? "bg-white text-black font-black"
                        : "bg-[#0d0d0d] text-white font-black"
                      : isDark
                        ? "text-white/50 hover:text-white"
                        : "text-stone-500 hover:text-stone-900"
                  }`}
                >
                  <PlusCircle size={11} />
                  <span>✍️ Qo'shish</span>
                </button>
                <button
                  onClick={() => setAdminSubTab("config")}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-2 font-sans text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer ${
                    adminSubTab === "config"
                      ? isDark
                        ? "bg-white text-black font-black"
                        : "bg-[#0d0d0d] text-white font-black"
                      : isDark
                        ? "text-white/50 hover:text-white"
                        : "text-stone-500 hover:text-stone-900"
                  }`}
                >
                  <Settings size={11} />
                  <span>⚙️ Kanal</span>
                </button>
              </div>

              {/* Sub-tab content */}
              {adminSubTab === "ai" ? (
                <AIAutoAddPanel
                  onMoviesAdded={handleMoviesAdded}
                  onResetDatabase={handleResetDatabase}
                  existingGenres={uniqueGenres}
                  theme={theme}
                />
              ) : adminSubTab === "manual" ? (
                <ManualAddPanel
                  onMovieAdded={(newMovie) => handleMoviesAdded([newMovie])}
                  theme={theme}
                />
              ) : (
                <ChannelSettingsPanel
                  theme={theme}
                  onConfigUpdated={fetchMovies}
                />
              )}
            </div>
          )}

          {/* TAB 3: FAVORITES LIST */}
          {activeTab === "favorites" && (
            <div className="flex flex-col gap-4">
              <h2 className={`font-editorial text-sm font-black uppercase tracking-[0.15em] border-b pb-2 ${
                isDark ? "text-white border-white/5" : "text-stone-900 border-stone-200"
              }`}>
                Sevimli Filmlaringiz
              </h2>
              {favoriteMovies.length === 0 ? (
                <div className={`text-center py-16 flex flex-col items-center justify-center border border-dashed p-6 ${
                  isDark ? "border-white/10 bg-white/5" : "border-stone-200 bg-white/40"
                }`}>
                  <Heart className={isDark ? "text-white/20 mb-3" : "text-stone-300 mb-3"} size={32} />
                  <p className={`font-editorial text-xs font-black uppercase tracking-wider ${isDark ? "text-white" : "text-stone-900"}`}>
                    Sevimlilar ro'yxati bo'sh
                  </p>
                  <p className={`mt-1 font-sans text-[9px] max-w-xs uppercase tracking-widest leading-relaxed ${
                    isDark ? "text-white/40" : "text-stone-500"
                  }`}>
                    Kinolarning batafsil ma'lumotlar oynasiga kirib, sevimli ro'yxatingizni shakllantiring.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3.5">
                  {favoriteMovies.map((movie) => (
                    <MovieCard
                      key={movie.id}
                      movie={movie}
                      onClick={() => setSelectedMovie(movie)}
                      theme={theme}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: SYSTEM STATS DASHBOARD */}
          {activeTab === "stats" && <StatsPanel movies={movies} theme={theme} />}
        </div>

        {/* BOTTOM TELEGRAM TAB BAR NAVIGATION */}
        <div
          className={`grid py-3 border-t select-none relative transition-colors ${
            isAdmin ? "grid-cols-4" : "grid-cols-3"
          } ${
            isDark ? "bg-black/40 border-white/5" : "bg-white/50 border-stone-200/50"
          }`}
        >
          {/* Tab 1: Kinolar */}
          <button
            onClick={() => setActiveTab("movies")}
            className={`flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors ${
              activeTab === "movies" ? "text-[#f5c518]" : isDark ? "text-white/40 hover:text-white" : "text-stone-500 hover:text-stone-900"
            }`}
          >
            <Film size={16} className={activeTab === "movies" ? "stroke-[2.5px]" : "stroke-[1.5px]"} />
            <span className="font-sans text-[8px] font-black uppercase tracking-wider mt-0.5">Kinolar</span>
          </button>

          {/* Tab 2: Admin Panel (Only visible if Admin mode is active) */}
          {isAdmin && (
            <button
              onClick={() => setActiveTab("admin-panel")}
              className={`flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors relative ${
                activeTab === "admin-panel" ? "text-[#f5c518]" : isDark ? "text-white/40 hover:text-white" : "text-stone-500 hover:text-stone-900"
              }`}
            >
              <PlusCircle size={16} className={activeTab === "admin-panel" ? "stroke-[2.5px]" : "stroke-[1.5px]"} />
              <span className="font-sans text-[8px] font-black uppercase tracking-wider mt-0.5">Kino Qo'shish</span>
              {movies.length <= 5 && (
                <span className="absolute top-0 right-4 flex h-1.5 w-1.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#f5c518] opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#f5c518]"></span>
                </span>
              )}
            </button>
          )}

          {/* Tab 3: Sevimli */}
          <button
            onClick={() => setActiveTab("favorites")}
            className={`flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors ${
              activeTab === "favorites" ? "text-[#f5c518]" : isDark ? "text-white/40 hover:text-white" : "text-stone-500 hover:text-stone-900"
            }`}
          >
            <Heart size={16} className={activeTab === "favorites" ? "stroke-[2.5px] fill-[#f5c518] text-[#f5c518]" : "stroke-[1.5px]"} />
            <span className="font-sans text-[8px] font-black uppercase tracking-wider mt-0.5">Sevimli</span>
          </button>

          {/* Tab 4: Statistika */}
          <button
            onClick={() => setActiveTab("stats")}
            className={`flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors ${
              activeTab === "stats" ? "text-[#f5c518]" : isDark ? "text-white/40 hover:text-white" : "text-stone-500 hover:text-stone-900"
            }`}
          >
            <BarChart3 size={16} className={activeTab === "stats" ? "stroke-[2.5px]" : "stroke-[1.5px]"} />
            <span className="font-sans text-[8px] font-black uppercase tracking-wider mt-0.5">Statistika</span>
          </button>
        </div>

        {/* FILM DETAIL SLIDE UP ACTION DRAWER */}
        <MovieDetailModal
          movie={selectedMovie}
          onClose={() => setSelectedMovie(null)}
          isFavorite={selectedMovie ? favorites.includes(selectedMovie.id) : false}
          onToggleFavorite={() => selectedMovie && toggleFavorite(selectedMovie.id)}
          onDelete={deleteMovie}
          onWatch={handleWatch}
          onUpdateQuality={updateMovieQuality}
          theme={theme}
          isAdmin={isAdmin}
        />

        {/* ABOUT MODAL POPUP */}
        <AnimatePresence>
          {showAboutModal && (
            <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4">
              <div className="absolute inset-0 cursor-pointer" onClick={() => setShowAboutModal(false)} />
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 15 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 15 }}
                className={`relative z-10 w-full max-w-sm rounded-none border p-5 shadow-2xl max-h-[85vh] overflow-y-auto backdrop-blur-3xl ${
                  isDark ? "border-white/10 bg-[#060a16]/95 text-white" : "border-stone-200 bg-white text-stone-900"
                }`}
              >
                <button
                  onClick={() => setShowAboutModal(false)}
                  className={`absolute right-4 top-4 hover:bg-white/10 p-1.5 transition-colors cursor-pointer ${
                    isDark ? "text-white/60 hover:text-white" : "text-stone-500 hover:text-stone-900"
                  }`}
                >
                  <X size={14} />
                </button>

                <div className="text-center mt-2">
                  <div className="w-12 h-12 mx-auto rounded-full bg-gradient-to-tr from-[#24A1DE] to-[#0088CC] flex items-center justify-center font-bold text-base text-white shadow-lg shadow-sky-500/15 mb-3">
                    KB
                  </div>
                  <h3 className="font-editorial text-lg font-black uppercase tracking-wider">KinoBot v2.0</h3>
                  <p className="text-[9px] font-mono font-bold text-green-500 uppercase tracking-widest mt-0.5">Telegram Mini App</p>
                </div>

                <div className={`mt-5 space-y-3.5 text-[10px] font-medium leading-relaxed uppercase tracking-wider ${
                  isDark ? "text-white/70" : "text-stone-600"
                }`}>
                  <p className="border-l-2 border-[#f5c518] pl-2.5">
                    <strong>KinoBot TMA</strong> - Telegram foydalanuvchilari uchun maxsus ishlab chiqilgan ilg'or, interaktiv filmlar katalogi mini-ilovasidir.
                  </p>
                  
                  <div className="space-y-1">
                    <strong className={isDark ? "text-white" : "text-stone-900"}>🔥 Imkoniyatlar:</strong>
                    <ul className="list-disc list-inside pl-1 space-y-1 text-[9px] normal-case tracking-normal font-sans">
                      <li>Filmlar qidiruvi va janrlar bo'yicha saralash</li>
                      <li>Film sifatini (4K, 1080p, 720p, 480p) foydalanuvchining o'zi sozlay olishi</li>
                      <li>Sevimlilar ro'yxatiga qo'shish va oflayn saqlash</li>
                      <li>Gemini AI integratsiyasi orqali avtomatik yangi kinolar qo'shish</li>
                      <li>Telegram kanal yoki guruhlariga to'g'ridan-to'g'ri integratsiya</li>
                    </ul>
                  </div>

                  <p className="text-[8px] text-center font-mono opacity-50 pt-3 border-t border-dashed border-white/15">
                    Dasturchi: @dadajonov19 • 2026
                  </p>
                </div>

                <div className="flex flex-col gap-2 mt-5">
                  <div className="text-center text-[8px] font-bold text-[#f5c518] uppercase tracking-wider mb-0.5">
                    Kodni Yuklab Olish:
                  </div>
                  
                  <a
                    href="/download-project-zip"
                    download="kinobot_full_project.zip"
                    className="w-full bg-green-600 hover:bg-green-500 text-white font-black py-2 text-[10px] uppercase tracking-widest transition-colors cursor-pointer flex items-center justify-center gap-2"
                    title="To'liq Node.js + React kodi"
                  >
                    <Download size={12} />
                    <span>1. To'liq Kod (Node + React)</span>
                  </a>

                  <a
                    href="/download-static-zip"
                    download="kinobot_static_site.zip"
                    className="w-full bg-sky-600 hover:bg-sky-500 text-white font-black py-2 text-[10px] uppercase tracking-widest transition-colors cursor-pointer flex items-center justify-center gap-2"
                    title="Tiiny.site va boshqa static xostinglar uchun"
                  >
                    <Download size={12} />
                    <span>2. Tiiny.site Uchun (Static)</span>
                  </a>
                  
                  <button
                    onClick={() => setShowAboutModal(false)}
                    className="w-full bg-[#f5c518] hover:bg-white text-black font-black py-2 text-[10px] uppercase tracking-widest transition-colors cursor-pointer mt-1"
                  >
                    Tushunarli
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
