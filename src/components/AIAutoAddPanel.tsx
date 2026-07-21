import { useState, useEffect } from "react";
import { Movie } from "../types";
import { Sparkles, Play, RefreshCw, Layers, CheckCircle2, AlertCircle, Trash2, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface AIAutoAddPanelProps {
  onMoviesAdded: (newMovies: Movie[]) => void;
  onResetDatabase: () => void;
  existingGenres: string[];
  theme?: "dark" | "light";
}

const LOADING_STEPS = [
  "Gemini 3.5-Flash modeli ishga tushirilmoqda...",
  "Mavjud filmlar takrorlanmasligi uchun ma'lumotlar bazasi tekshirilmoqda...",
  "Internet tarmog'idan eng so'nggi va yuqori reytingli kinolar qidirilmoqda...",
  "Kinolarning ssenariysi, reytingi va davomiyligi o'rganilmoqda...",
  "Tavsiflar va sarlavhalar o'zbek tiliga mukammal tarjima qilinmoqda...",
  "Unsplash platformasidan yuqori sifatli posterlar bog'lanmoqda...",
  "Kino bot ma'lumotlar bazasi yangilanmoqda..."
];

export default function AIAutoAddPanel({ onMoviesAdded, onResetDatabase, existingGenres, theme = "dark" }: AIAutoAddPanelProps) {
  const [count, setCount] = useState<number>(5);
  const [selectedGenre, setSelectedGenre] = useState<string>("Barchasi");
  const [loading, setLoading] = useState<boolean>(false);
  const [currentStepIdx, setCurrentStepIdx] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);
  const [addedMovies, setAddedMovies] = useState<Movie[]>([]);
  const [showSuccess, setShowSuccess] = useState<boolean>(false);

  // Cycle through loading steps to keep the user engaged
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (loading) {
      setCurrentStepIdx(0);
      interval = setInterval(() => {
        setCurrentStepIdx((prev) => {
          if (prev < LOADING_STEPS.length - 1) {
            return prev + 1;
          }
          return prev; // hold on the last step
        });
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [loading]);

  const handleAutoAdd = async () => {
    setLoading(true);
    setError(null);
    setShowSuccess(false);
    setAddedMovies([]);
    
    try {
      const response = await fetch("/api/movies/auto-add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ genre: selectedGenre, count }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || "Serverda xatolik yuz berdi");
      }
      
      if (data.success && data.addedCount > 0) {
        setAddedMovies(data.addedMovies);
        onMoviesAdded(data.addedMovies);
        setShowSuccess(true);
      } else {
        setError("Gemini yangi takrorlanmas kino topa olmadi yoki barcha tavsiya etilgan kinolar botda allaqachon mavjud.");
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Tizimda noma'lum xatolik ro'y berdi.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async () => {
    if (window.confirm("Kino bot bazasini boshlang'ich holatiga (5 ta asosiy kinoga) qaytarmoqchimisiz? Barcha AI qo'shgan kinolaringiz o'chib ketadi.")) {
      try {
        const response = await fetch("/api/movies/reset", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
        });
        if (response.ok) {
          onResetDatabase();
          setAddedMovies([]);
          setShowSuccess(false);
          alert("Kino bot bazasi boshlang'ich holatga muvaffaqiyatli qaytarildi!");
        }
      } catch (err) {
        console.error(err);
        alert("Reset qilishda xatolik yuz berdi.");
      }
    }
  };

  const isDark = theme === "dark";

  return (
    <div className="flex flex-col gap-6" id="ai-auto-add-panel">
      {/* Intro Banner Card */}
      <div className={`rounded-none border p-5 shadow-2xl relative overflow-hidden backdrop-blur-md ${
        isDark ? "bg-white/5 border-white/10" : "bg-white/45 border-stone-200/50"
      }`}>
        <div className="absolute top-0 right-0 p-4 opacity-10 select-none pointer-events-none">
          <Sparkles size={80} className="text-[#f5c518]" />
        </div>
        <div className="flex items-start gap-4 relative z-10">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-none bg-[#f5c518] text-black">
            <Sparkles size={18} />
          </div>
          <div>
            <h3 className={`font-editorial text-lg font-black tracking-tight uppercase ${
              isDark ? "text-white" : "text-stone-900"
            }`}>
              Gemini AI Avto-Qo'shish Dvigateli
            </h3>
            <p className={`mt-1 font-sans text-xs leading-relaxed font-light ${
              isDark ? "text-white/60" : "text-stone-600"
            }`}>
              Ushbu bo'lim kino botning eng qudratli funksiyasidir! Birgina tugmani bosish orqali, Google Gemini 3.5-Flash modeli butun dunyo kino-arxivlarini o'rganadi va botda yo'q, o'ta ommabop kinolarni topib, ularning barcha ma'lumotlarini o'zbek tiliga mukammal o'g'irib botga avtomatik qo'shadi.
            </p>
          </div>
        </div>
      </div>

      {!loading && !showSuccess && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className={`rounded-none border p-5 shadow-2xl backdrop-blur-md ${
            isDark ? "border-white/10 bg-white/5" : "border-stone-200/50 bg-white/45"
          }`}
        >
          <h4 className={`font-display font-black text-[10px] uppercase tracking-[0.2em] flex items-center gap-1.5 border-b pb-2 ${
            isDark ? "text-white/50 border-white/5" : "text-stone-500 border-stone-200"
          }`}>
            <Layers size={13} className="text-[#f5c518]" />
            AI Nastroykalari
          </h4>

          {/* Count selector */}
          <div className="mt-4">
            <label className={`block font-sans text-[10px] uppercase tracking-widest font-bold mb-2 ${
              isDark ? "text-white/40" : "text-stone-500"
            }`}>
              Qancha yangi kino avtomatik qo'shilsin?
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[2, 5, 10].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setCount(num)}
                  className={`rounded-none py-2.5 font-mono text-xs font-black uppercase tracking-wider transition-all cursor-pointer border ${
                    count === num
                      ? isDark 
                        ? "bg-white border-white text-black font-black"
                        : "bg-[#0d0d0d] border-[#0d0d0d] text-white font-black"
                      : isDark
                        ? "bg-[#050505]/60 border-white/10 text-white/60 hover:border-white/20 hover:text-white"
                        : "bg-stone-50 border-stone-200 text-stone-600 hover:border-stone-400 hover:text-stone-900"
                  }`}
                >
                  {num} ta
                </button>
              ))}
            </div>
          </div>

          {/* Genre target selector */}
          <div className="mt-5">
            <label className={`block font-sans text-[10px] uppercase tracking-widest font-bold mb-2 ${
              isDark ? "text-white/40" : "text-stone-500"
            }`}>
              Qaysi janrdagi kinolar qidirilsin?
            </label>
            <div className="flex flex-wrap gap-1.5">
              {["Barchasi", "Jangari", "Fantastika", "Drama", "Triller", "Komediya", "Detektiv"].map((genre) => (
                <button
                  key={genre}
                  type="button"
                  onClick={() => setSelectedGenre(genre)}
                  className={`rounded-none px-3 py-1.5 font-sans text-[9px] font-bold uppercase tracking-wider transition-all cursor-pointer border ${
                    selectedGenre === genre
                      ? "bg-[#f5c518] border-[#f5c518] text-black"
                      : isDark
                        ? "bg-[#050505]/40 border-white/10 text-white/60 hover:border-white/20 hover:text-white"
                        : "bg-stone-50 border-stone-200 text-stone-600 hover:border-stone-400 hover:text-stone-900"
                  }`}
                >
                  {genre}
                </button>
              ))}
            </div>
          </div>

          {/* Launch Button */}
          <button
            onClick={handleAutoAdd}
            className={`mt-6 flex w-full items-center justify-center gap-2 rounded-none py-3.5 font-editorial text-xs font-black uppercase tracking-widest transition-colors cursor-pointer ${
              isDark 
                ? "bg-white hover:bg-[#f5c518] text-black" 
                : "bg-[#0d0d0d] hover:bg-[#f5c518] text-white hover:text-black hover:border-transparent"
            }`}
          >
            <Sparkles size={13} />
            <span>AI Avtomatik Qo'shishni Boshlash</span>
          </button>
        </motion.div>
      )}

      {/* Loading State with simulated phases */}
      <AnimatePresence>
        {loading && (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className={`rounded-none border p-8 text-center shadow-2xl ${
              isDark ? "border-white/10 bg-[#050505]" : "border-stone-200 bg-white"
            }`}
          >
            <div className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-none bg-white/5 text-[#f5c518] border border-white/10">
              <RefreshCw className="animate-spin text-[#f5c518]" size={24} />
              <div className="absolute inset-0 border border-dashed border-[#f5c518]/30 animate-ping" />
            </div>

            <h4 className={`mt-5 font-editorial text-lg font-black uppercase tracking-tight ${
              isDark ? "text-white" : "text-stone-900"
            }`}>
              Yangi kinolar generatsiya qilinmoqda
            </h4>
            
            <div className="mt-3 flex items-center justify-center gap-2">
              <span className="flex h-1 w-1 bg-[#f5c518] animate-bounce" />
              <span className="flex h-1 w-1 bg-[#f5c518] animate-bounce [animation-delay:0.2s]" />
              <span className="flex h-1 w-1 bg-[#f5c518] animate-bounce [animation-delay:0.4s]" />
            </div>

            <div className={`mt-6 min-h-[50px] rounded-none px-4 py-3 font-sans text-xs leading-relaxed max-w-sm mx-auto font-light ${
              isDark ? "bg-[#0a0a0a] border-white/5 text-white/80" : "bg-stone-50 border-stone-200 text-stone-800"
            }`}>
              {LOADING_STEPS[currentStepIdx]}
            </div>

            <p className={`mt-4 text-[9px] font-sans uppercase tracking-wider ${
              isDark ? "text-white/40" : "text-stone-400"
            }`}>
              Bu jarayon taxminan 10-20 soniya vaqt oladi. Iltimos, sahifani yopmang.
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Success State */}
      <AnimatePresence>
        {showSuccess && !loading && addedMovies.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 15 }}
            className={`rounded-none border p-5 ${
              isDark ? "border-[#f5c518]/30 bg-[#f5c518]/5" : "border-[#f5c518]/50 bg-[#f5c518]/10"
            }`}
          >
            <div className={`flex items-center gap-2.5 text-[#f5c518] border-b pb-2 ${
              isDark ? "border-white/5" : "border-stone-200"
            }`}>
              <CheckCircle2 size={18} />
              <h4 className={`font-editorial font-black text-base uppercase tracking-tight ${
                isDark ? "text-white" : "text-stone-900"
              }`}>
                Muvaffaqiyatli qo'shildi! ({addedMovies.length} ta yangi kino)
              </h4>
            </div>

            <p className={`mt-2 font-sans text-xs font-light leading-relaxed ${
              isDark ? "text-white/70" : "text-stone-700"
            }`}>
              Google Gemini kino boti uchun quyidagi haqiqiy ommabop filmlarni avtomatik tarzda kashf etdi, ma'lumotlarini o'zbek tiliga tarjima qildi va botga joyladi:
            </p>

            {/* List of newly added titles */}
            <div className="mt-4 flex flex-col gap-2">
              {addedMovies.map((movie, idx) => (
                <div
                  key={movie.id}
                  className={`flex items-center justify-between rounded-none border p-2.5 ${
                    isDark ? "bg-[#0a0a0a] border-white/5" : "bg-white border-stone-200"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={movie.posterUrl}
                      alt={movie.title}
                      referrerPolicy="no-referrer"
                      className="h-10 w-7 rounded-none object-cover bg-black"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src =
                          "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=600";
                      }}
                    />
                    <div>
                      <h5 className={`font-display font-bold text-xs uppercase tracking-wider line-clamp-1 ${
                        isDark ? "text-white" : "text-stone-900"
                      }`}>
                        {movie.title}
                      </h5>
                      <span className={`font-sans text-[9px] uppercase tracking-widest line-clamp-1 ${
                        isDark ? "text-white/40" : "text-stone-500"
                      }`}>
                        {movie.originalTitle} • {movie.year}y
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 bg-[#f5c518] px-1.5 py-0.5 font-mono text-[9px] font-black text-black">
                    <span>{movie.rating.toFixed(1)}</span>
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() => {
                setShowSuccess(false);
                setAddedMovies([]);
              }}
              className={`mt-4 w-full rounded-none py-2.5 font-sans text-xs font-black uppercase tracking-widest cursor-pointer transition-all text-center ${
                isDark 
                  ? "bg-white text-black hover:bg-[#f5c518]" 
                  : "bg-[#0d0d0d] text-white hover:bg-[#f5c518] hover:text-black"
              }`}
            >
              Yana kino qo'shish
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Error state */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex gap-2.5 rounded-none border border-red-950 bg-red-950/10 p-4 text-xs text-red-400"
          >
            <AlertCircle size={14} className="shrink-0" />
            <div>
              <p className="font-bold text-white uppercase tracking-wider">Xatolik yuz berdi</p>
              <p className="mt-1 font-sans text-white/70 leading-relaxed font-light">{error}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Database control reset card */}
      <div className={`rounded-none border p-5 mt-2 ${
        isDark ? "border-white/5 bg-[#0a0a0a]" : "border-stone-200 bg-white"
      }`}>
        <h5 className={`font-display font-black text-[10px] uppercase tracking-widest ${
          isDark ? "text-white/40" : "text-stone-500"
        }`}>
          Tizim sozlamalari
        </h5>
        <p className={`mt-1 font-sans text-[11px] leading-relaxed font-light ${
          isDark ? "text-white/50" : "text-stone-600"
        }`}>
          Agarda bazadagi kinolarni butunlay tozalab, faqat boshlang'ich 5 ta o'zbek tilidagi mashhur film bilan boshlamoqchi bo'lsangiz, bazani reset qilishingiz mumkin.
        </p>

        <button
          onClick={handleReset}
          className="mt-4 flex items-center justify-center gap-1.5 rounded-none border border-red-950 bg-red-950/20 hover:bg-red-950/40 px-4 py-2.5 font-sans text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer text-red-400"
        >
          <Trash2 size={12} />
          <span>Barcha kino bazasini reset qilish</span>
        </button>
      </div>
    </div>
  );
}
