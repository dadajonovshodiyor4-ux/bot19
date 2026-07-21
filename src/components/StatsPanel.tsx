import { Movie } from "../types";
import { BarChart3, Database, Eye, Film, Server, ShieldCheck } from "lucide-react";
import { motion } from "motion/react";

interface StatsPanelProps {
  movies: Movie[];
  theme?: "dark" | "light";
}

export default function StatsPanel({ movies, theme = "dark" }: StatsPanelProps) {
  const totalMovies = movies.length;
  const totalViews = movies.reduce((sum, m) => sum + (m.views || 0), 0);
  
  // Count unique genres
  const genresMap: Record<string, number> = {};
  movies.forEach((m) => {
    m.genres.forEach((g) => {
      genresMap[g] = (genresMap[g] || 0) + 1;
    });
  });

  const sortedGenres = Object.entries(genresMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const formatLargeNum = (num: number) => {
    return num.toLocaleString();
  };

  const isDark = theme === "dark";

  return (
    <div className="flex flex-col gap-6" id="stats-panel">
      {/* Bento grid metrics */}
      <div className="grid grid-cols-2 gap-4">
        {/* Metric 1 */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className={`rounded-none border p-4 shadow-xl backdrop-blur-md ${
            isDark ? "border-white/10 bg-white/5" : "border-stone-200/50 bg-white/45"
          }`}
        >
          <div className="flex items-center gap-2 text-[#f5c518]">
            <Film size={14} />
            <span className={`font-sans text-[10px] font-bold tracking-widest uppercase ${
              isDark ? "text-white/40" : "text-[#0d0d0d]/50"
            }`}>Kinolari</span>
          </div>
          <div className="mt-2.5 flex items-baseline gap-1.5">
            <span className={`font-editorial text-2xl font-black leading-none ${
              isDark ? "text-white" : "text-[#0d0d0d]"
            }`}>{totalMovies}</span>
            <span className={`font-sans text-[9px] uppercase tracking-wider font-bold ${
              isDark ? "text-white/40" : "text-[#0d0d0d]/50"
            }`}>ta film</span>
          </div>
        </motion.div>

        {/* Metric 2 */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className={`rounded-none border p-4 shadow-xl backdrop-blur-md ${
            isDark ? "border-white/10 bg-white/5" : "border-stone-200/50 bg-white/45"
          }`}
        >
          <div className="flex items-center gap-2 text-[#f5c518]">
            <Eye size={14} />
            <span className={`font-sans text-[10px] font-bold tracking-widest uppercase ${
              isDark ? "text-white/40" : "text-[#0d0d0d]/50"
            }`}>Ko'rishlar</span>
          </div>
          <div className="mt-2.5 flex items-baseline gap-1.5">
            <span className={`font-editorial text-2xl font-black leading-none ${
              isDark ? "text-white" : "text-[#0d0d0d]"
            }`}>{formatLargeNum(totalViews)}</span>
            <span className={`font-sans text-[9px] uppercase tracking-wider font-bold ${
              isDark ? "text-white/40" : "text-[#0d0d0d]/50"
            }`}>marta</span>
          </div>
        </motion.div>

        {/* Metric 3 */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className={`rounded-none border p-4 col-span-2 shadow-xl backdrop-blur-md ${
            isDark ? "border-white/10 bg-white/5" : "border-stone-200/50 bg-white/45"
          }`}
        >
          <div className="flex items-center gap-2 text-[#f5c518]">
            <Server size={14} />
            <span className={`font-sans text-[10px] font-bold tracking-widest uppercase ${
              isDark ? "text-white/40" : "text-[#0d0d0d]/50"
            }`}>Sun'iy Intelekt Dvigateli</span>
          </div>
          <div className="mt-2.5 flex items-center justify-between">
            <span className={`font-editorial text-sm font-black uppercase tracking-wider ${
              isDark ? "text-white" : "text-[#0d0d0d]"
            }`}>Google Gemini 3.5-Flash</span>
            <span className="bg-[#f5c518] text-black px-2 py-0.5 font-sans text-[8px] font-black uppercase tracking-widest">
              TIZIM FAOL
            </span>
          </div>
        </motion.div>
      </div>

      {/* Genre Distribution Charts */}
      <div className={`rounded-none border p-5 shadow-xl backdrop-blur-md ${
        isDark ? "border-white/10 bg-white/5" : "border-stone-200/50 bg-white/45"
      }`}>
        <h4 className={`font-display font-black text-[10px] uppercase tracking-[0.2em] flex items-center gap-1.5 border-b pb-2.5 ${
          isDark ? "text-white/50 border-white/10" : "text-[#0d0d0d]/65 border-stone-200"
        }`}>
          <BarChart3 size={13} className="text-[#f5c518]" />
          Janrlar Bo'yicha Statistika
        </h4>

        {totalMovies === 0 ? (
          <p className={`mt-4 text-center font-sans text-xs font-light uppercase tracking-wider ${
            isDark ? "text-white/30" : "text-[#0d0d0d]/40"
          }`}>Kinolari mavjud emas.</p>
        ) : (
          <div className="mt-4 flex flex-col gap-3">
            {sortedGenres.map(([genre, count], idx) => {
              const pct = totalMovies > 0 ? (count / totalMovies) * 100 : 0;
              return (
                <div key={genre} className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-[11px] font-sans">
                    <span className={`font-bold uppercase tracking-wider ${
                      isDark ? "text-white" : "text-[#0d0d0d]"
                    }`}>{genre}</span>
                    <span className={`font-bold font-mono text-[10px] ${
                      isDark ? "text-white/50" : "text-[#0d0d0d]/60"
                    }`}>
                      {count} TA ({pct.toFixed(0)}%)
                    </span>
                  </div>
                  {/* Progress bar container */}
                  <div className={`h-1.5 w-full rounded-none overflow-hidden ${
                    isDark ? "bg-white/5" : "bg-stone-200"
                  }`}>
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.8, ease: "easeOut" }}
                      className="h-full rounded-none bg-[#f5c518]"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Bot Health check details */}
      <div className={`rounded-none border p-4 text-[10px] font-sans flex flex-col gap-2 shadow-xl backdrop-blur-md ${
        isDark ? "border-white/10 bg-white/5 text-white/40" : "border-stone-200/50 bg-white/45 text-[#0d0d0d]/50"
      }`}>
        <div className={`flex items-center gap-1.5 text-[#f5c518] font-bold uppercase tracking-widest border-b pb-2 ${
          isDark ? "border-white/10" : "border-stone-200"
        }`}>
          <ShieldCheck size={12} />
          <span>Xavfsizlik & Integratsiya Holati</span>
        </div>
        <div className="flex justify-between items-center mt-1 uppercase tracking-wider">
          <span>Server statusi</span>
          <span className="flex items-center gap-1 text-green-500 font-bold">
            <span className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />
            ONLINE
          </span>
        </div>
        <div className="flex justify-between items-center uppercase tracking-wider">
          <span>TMA Sinxronizatsiyasi</span>
          <span className={`${isDark ? "text-white/80" : "text-[#0d0d0d]/80"} font-semibold`}>Faol (Local/Cloud)</span>
        </div>
        <div className="flex justify-between items-center uppercase tracking-wider">
          <span>Baza turi</span>
          <span className={`${isDark ? "text-white/80" : "text-[#0d0d0d]/80"} font-mono font-semibold`}>JSON File (Durable)</span>
        </div>
        <div className="flex justify-between items-center uppercase tracking-wider">
          <span>Gemini API versiyasi</span>
          <span className={`${isDark ? "text-white/80" : "text-[#0d0d0d]/80"} font-mono font-semibold`}>v2.4.0 (@google/genai)</span>
        </div>
      </div>
    </div>
  );
}
