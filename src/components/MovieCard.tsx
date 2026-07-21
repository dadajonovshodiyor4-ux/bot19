import { Movie } from "../types";
import { Star, Eye, Calendar, Film } from "lucide-react";
import { motion } from "motion/react";

interface MovieCardProps {
  key?: string;
  movie: Movie;
  onClick: () => void;
  theme?: "dark" | "light";
}

export default function MovieCard({ movie, onClick, theme = "dark" }: MovieCardProps) {
  // Format view count for display (e.g. 15.2K views)
  const formatViews = (views: number) => {
    if (views >= 1000) {
      return (views / 1000).toFixed(1) + "K";
    }
    return views.toString();
  };

  const isDark = theme === "dark";

  return (
    <motion.div
      id={`movie-card-${movie.id}`}
      layout
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.3 }}
      whileHover={{ y: -2, borderColor: isDark ? "rgba(245, 197, 24, 0.4)" : "rgba(245, 197, 24, 0.6)" }}
      onClick={onClick}
      className={`group relative cursor-pointer overflow-hidden rounded-none border shadow-2xl transition-all duration-300 ${
        isDark ? "bg-white/5 border-white/10 hover:bg-white/10" : "bg-white/70 border-stone-200/50 hover:bg-white/85"
      }`}
    >
      {/* Quality Badge Overlay */}
      <span className="absolute top-2 left-2 z-10 flex items-center gap-1 bg-black/85 px-1.5 py-0.5 font-mono text-[9px] font-bold tracking-wider text-[#f5c518] border border-[#f5c518]/20">
        {movie.quality}
      </span>

      {/* Language Badge Overlay */}
      <span className="absolute top-2 right-2 z-10 bg-[#f5c518] text-black px-1.5 py-0.5 font-sans text-[8px] font-black uppercase tracking-wider">
        {movie.language.includes("Tarjima") ? "TARJIMA" : "O'ZBEKCHA"}
      </span>

      {/* Image Poster Wrapper */}
      <div className={`relative aspect-[2/3] w-full overflow-hidden ${isDark ? "bg-black/40" : "bg-stone-100"}`}>
        <img
          src={movie.posterUrl}
          alt={movie.title}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          onError={(e) => {
            (e.target as HTMLImageElement).src =
              "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=600";
          }}
        />
        {/* Editorial gradient overlay */}
        <div className={`absolute inset-0 bg-gradient-to-t ${
          isDark ? "from-black/75 via-black/10 to-transparent" : "from-white/80 via-white/10 to-transparent"
        }`} />

        {/* Floating views & duration info */}
        <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between text-[10px] text-white/90">
          <div className="flex items-center gap-1 bg-black/60 px-1 py-0.5 font-mono text-[10px] tracking-tight">
            <Eye size={10} className="text-white/55" />
            <span>{formatViews(movie.views)}</span>
          </div>
          <span className="bg-black/60 px-1 py-0.5 font-sans text-[9px] text-white/80 font-bold uppercase tracking-wider">
            {movie.duration}
          </span>
        </div>
      </div>

      {/* Movie Details Info */}
      <div className="p-3 bg-transparent">
        <h3 className={`line-clamp-1 font-display font-bold text-[13px] uppercase tracking-wider group-hover:text-[#f5c518] transition-colors ${
          isDark ? "text-white" : "text-stone-900"
        }`}>
          {movie.title}
        </h3>
        <p className={`line-clamp-1 font-sans text-[10px] uppercase tracking-widest mt-0.5 ${
          isDark ? "text-white/40" : "text-stone-500"
        }`}>
          {movie.originalTitle}
        </p>

        {/* Rating & Year Row */}
        <div className={`mt-2.5 flex items-center justify-between border-t pt-2 text-[10px] ${
          isDark ? "border-white/5" : "border-stone-200"
        }`}>
          <div className="flex items-center gap-1 bg-[#f5c518] px-1.5 py-0.5 font-black text-black">
            <Star size={10} className="fill-black text-black" />
            <span className="font-mono text-[9px] leading-none">{movie.rating.toFixed(1)}</span>
          </div>
          <div className={`flex items-center gap-1 font-mono text-[9px] ${
            isDark ? "text-white/40" : "text-stone-400"
          }`}>
            <Calendar size={10} />
            <span>{movie.year}</span>
          </div>
        </div>

        {/* Genre Chips list */}
        <div className="mt-2.5 flex flex-wrap gap-1">
          {movie.genres.slice(0, 2).map((genre, index) => (
            <span
              key={index}
              className={`px-1.5 py-0.5 font-sans text-[8px] font-semibold uppercase tracking-widest ${
                isDark ? "bg-white/5 text-white/50" : "bg-stone-100 text-stone-500"
              }`}
            >
              {genre}
            </span>
          ))}
          {movie.genres.length > 2 && (
            <span className={`px-1 py-0.5 font-mono text-[8px] font-bold ${
              isDark ? "bg-white/5 text-white/30" : "bg-stone-100 text-stone-400"
            }`}>
              +{movie.genres.length - 2}
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
}
