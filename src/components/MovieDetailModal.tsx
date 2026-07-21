import { Movie } from "../types";
import { X, Play, Heart, Clock, Star, Calendar, Trash2, Shield, Eye } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useState } from "react";

interface MovieDetailModalProps {
  movie: Movie | null;
  onClose: () => void;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onDelete: (id: string) => void;
  onWatch: (id: string) => void;
  onUpdateQuality: (id: string, quality: string) => void;
  theme?: "dark" | "light";
  isAdmin?: boolean;
}

export default function MovieDetailModal({
  movie,
  onClose,
  isFavorite,
  onToggleFavorite,
  onDelete,
  onWatch,
  onUpdateQuality,
  theme = "dark",
  isAdmin = false,
}: MovieDetailModalProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [showWatchToast, setShowWatchToast] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  if (!movie) return null;

  const handleWatchClick = () => {
    setShowWatchToast(true);
    onWatch(movie.id);
    setTimeout(() => {
      setShowWatchToast(false);
      window.open(movie.videoUrl, "_blank");
    }, 1500);
  };

  const isDark = theme === "dark";

  return (
    <AnimatePresence>
      <div className="absolute inset-0 z-50 flex items-end justify-center bg-black/85 backdrop-blur-sm">
        {/* Click outside to close */}
        <div className="absolute inset-0 cursor-pointer" onClick={onClose} />

        {/* Action Sheet Container */}
        <motion.div
          id="movie-detail-modal"
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          exit={{ y: "100%" }}
          transition={{ type: "spring", damping: 30, stiffness: 220 }}
          className={`relative z-10 w-full max-w-lg rounded-none border-t p-5 pb-6 shadow-2xl max-h-[88%] overflow-y-auto backdrop-blur-3xl ${
            isDark ? "border-white/10 bg-[#060a16]/90 text-white" : "border-stone-200/60 bg-white/95 text-stone-900"
          }`}
        >
          {/* Draggable Handle Indicator for Telegram Mini App look */}
          <div className={`mx-auto -mt-3 mb-5 h-1 w-12 rounded-none ${isDark ? "bg-white/10" : "bg-stone-300"}`} />

          {/* Close button */}
          <button
            onClick={onClose}
            className={`absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-none border transition-colors ${
              isDark 
                ? "bg-white/5 border-white/10 text-white/60 hover:text-white" 
                : "bg-stone-100/80 border-stone-200 text-stone-500 hover:text-stone-900"
            }`}
          >
            <X size={16} />
          </button>

          {/* Top Banner and Poster Section */}
          <div className="flex gap-4 items-start">
            <div className={`relative aspect-[2/3] w-24 xs:w-28 sm:w-32 flex-shrink-0 overflow-hidden rounded-none border ${
              isDark ? "bg-black/30 border-white/10" : "bg-stone-100 border-stone-200"
            }`}>
              <img
                src={movie.posterUrl}
                alt={movie.title}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src =
                    "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=600";
                }}
              />
            </div>

            <div className="flex-1 min-w-0">
              {/* Badges */}
              <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                <span className="bg-[#f5c518] text-black px-1.5 py-0.5 font-sans text-[9px] font-black uppercase tracking-wider">
                  {movie.quality}
                </span>
                <span className={`px-1.5 py-0.5 font-sans text-[9px] font-semibold uppercase tracking-wider border ${
                  isDark ? "bg-white/5 border-white/10 text-white/70" : "bg-stone-100 border-stone-200 text-stone-700"
                }`}>
                  {movie.language}
                </span>
              </div>

              <h2 className={`font-editorial text-xl xs:text-2xl sm:text-3xl font-black uppercase tracking-tight leading-tight mt-1 ${
                isDark ? "text-white" : "text-stone-900"
              }`}>
                {movie.title}
              </h2>
              <p className={`font-sans text-[10px] sm:text-xs uppercase tracking-widest mt-0.5 truncate ${
                isDark ? "text-white/50" : "text-stone-500"
              }`}>
                {movie.originalTitle}
              </p>
            </div>
          </div>

          {/* Grid Metadata - Moved below to utilize full width on any phone size */}
          <div className="mt-4 grid grid-cols-3 gap-2 text-center text-[10px]">
            <div className={`border p-2 ${isDark ? "bg-white/5 border-white/10" : "bg-stone-100/50 border-stone-200/50"}`}>
              <span className={`block uppercase tracking-wider mb-1 font-bold text-[8px] ${isDark ? "text-white/40" : "text-stone-500"}`}>Reyting</span>
              <div className="flex items-center justify-center gap-1 font-mono text-[#f5c518] font-black">
                <Star size={11} className="fill-[#f5c518]" />
                <span>{movie.rating.toFixed(1)}</span>
              </div>
            </div>
            <div className={`border p-2 ${isDark ? "bg-white/5 border-white/10" : "bg-stone-100/50 border-stone-200/50"}`}>
              <span className={`block uppercase tracking-wider mb-1 font-bold text-[8px] ${isDark ? "text-white/40" : "text-stone-500"}`}>Yili</span>
              <div className={`flex items-center justify-center gap-1 font-mono font-black ${isDark ? "text-white/80" : "text-stone-800"}`}>
                <Calendar size={11} className={isDark ? "text-white/40" : "text-stone-400"} />
                <span>{movie.year}</span>
              </div>
            </div>
            <div className={`border p-2 ${isDark ? "bg-white/5 border-white/10" : "bg-stone-100/50 border-stone-200/50"}`}>
              <span className={`block uppercase tracking-wider mb-1 font-bold text-[8px] ${isDark ? "text-white/40" : "text-stone-500"}`}>Vaqti</span>
              <div className={`flex items-center justify-center gap-1 font-sans font-bold uppercase ${isDark ? "text-white/80" : "text-stone-800"}`}>
                <Clock size={11} className={isDark ? "text-white/40" : "text-stone-400"} />
                <span className="truncate">{movie.duration}</span>
              </div>
            </div>
          </div>

          {/* Genres row */}
          <div className="mt-5 flex flex-wrap gap-1.5">
            {movie.genres.map((genre, index) => (
              <span
                key={index}
                className={`border px-3 py-1 font-sans text-[10px] uppercase font-semibold tracking-wider ${
                  isDark ? "bg-white/5 border-white/10 text-white/70" : "bg-stone-100 border-stone-200 text-stone-700"
                }`}
              >
                {genre}
              </span>
            ))}
          </div>

          {/* Description Section */}
          <div className="mt-5">
            <h4 className={`font-display font-black border-b pb-1.5 text-[10px] uppercase tracking-[0.2em] ${
              isDark ? "text-white/40 border-white/5" : "text-stone-500 border-stone-200"
            }`}>
              Kino Haqida Tavsif
            </h4>
            <p className={`mt-2 font-sans text-xs leading-relaxed text-justify font-light ${
              isDark ? "text-white/70" : "text-stone-700"
            }`}>
              {movie.description}
            </p>
          </div>

          {/* Quality Selector Section */}
          <div className="mt-5">
            <h4 className={`font-display font-black border-b pb-1.5 text-[10px] uppercase tracking-[0.2em] flex items-center justify-between ${
              isDark ? "text-white/40 border-white/5" : "text-stone-500 border-stone-200"
            }`}>
              <span>Sifatni O'zgartirish (Foydalanuvchi Tanlovi)</span>
              <span className="text-[#f5c518] font-black font-mono text-[9px]">{movie.quality}</span>
            </h4>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {["UHD 4K", "FHD 1080p", "HD 720p", "SD 480p"].map((q) => {
                const isActive = movie.quality === q;
                return (
                  <button
                    key={q}
                    onClick={() => onUpdateQuality(movie.id, q)}
                    className={`px-3 py-1.5 font-mono text-[9px] font-black uppercase tracking-wider transition-all border cursor-pointer ${
                      isActive
                        ? "bg-[#f5c518] border-[#f5c518] text-black shadow-lg shadow-[#f5c518]/10"
                        : isDark
                          ? "bg-white/5 border-white/10 text-white/60 hover:text-white hover:bg-white/10"
                          : "bg-stone-100 border-stone-200 text-stone-600 hover:text-stone-900 hover:bg-stone-200"
                    }`}
                  >
                    {q}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Views stats */}
          <div className={`mt-4 flex items-center gap-1.5 text-[9px] font-mono uppercase tracking-wider ${
            isDark ? "text-white/40" : "text-stone-500"
          }`}>
            <Eye size={11} />
            <span>{movie.views.toLocaleString()} marta ko'rildi</span>
            <span className={isDark ? "text-white/20" : "text-stone-300"}>•</span>
            <span>Qo'shildi: {new Date(movie.addedAt).toLocaleDateString()}</span>
          </div>

          {/* Action Buttons */}
          <div className="mt-6 flex flex-col gap-3">
            {/* Primary Watch Link */}
            <button
              onClick={handleWatchClick}
              className={`flex w-full items-center justify-center gap-2 rounded-none py-3.5 font-editorial text-xs font-black uppercase tracking-widest transition-colors cursor-pointer ${
                isDark 
                  ? "bg-white text-black hover:bg-[#f5c518]" 
                  : "bg-[#0d0d0d] text-white hover:bg-[#f5c518] hover:text-black"
              }`}
            >
              <Play size={14} className={isDark ? "fill-black text-black" : "fill-white text-white group-hover:fill-black"} />
              <span>Telegramda Tomosha Qilish</span>
            </button>

            <div className="flex gap-2 items-center">
              {/* Favorite toggle */}
              <button
                onClick={onToggleFavorite}
                className={`flex flex-1 items-center justify-center gap-2 rounded-none border py-2.5 font-sans text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                  isFavorite
                    ? "bg-[#f5c518]/10 border-[#f5c518]/30 text-[#f5c518] hover:bg-[#f5c518]/20"
                    : isDark
                      ? "border-white/10 bg-[#0a0a0a] text-white/75 hover:bg-white/5"
                      : "border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100"
                }`}
              >
                <Heart size={12} className={isFavorite ? "fill-[#f5c518] text-[#f5c518]" : ""} />
                <span>{isFavorite ? "SEVIMLI RO'YXATIDA" : "SEVIMLILARGA QO'SHISH"}</span>
              </button>

              {/* Delete action */}
              {!showDeleteConfirm ? (
                <button
                  onClick={() => setShowDeleteConfirm(true)}
                  className="flex items-center justify-center gap-2 rounded-none border border-red-950 bg-red-950/20 text-red-400 hover:bg-red-950/40 px-4 py-2.5 font-sans text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer"
                >
                  <Trash2 size={12} />
                  <span>O'CHIRISH</span>
                </button>
              ) : (
                <div className={`flex items-center gap-1.5 border border-red-500/30 p-1 rounded-none ${
                  isDark ? "bg-red-950/40" : "bg-red-50"
                }`}>
                  <span className="text-[8px] text-red-500 font-black uppercase px-1.5">O'chirilsinmi?</span>
                  <button
                    onClick={async () => {
                      setIsDeleting(true);
                      try {
                        await onDelete(movie.id);
                        onClose();
                      } catch (error) {
                        console.error(error);
                      } finally {
                        setIsDeleting(false);
                        setShowDeleteConfirm(false);
                      }
                    }}
                    disabled={isDeleting}
                    className="bg-red-600 hover:bg-red-500 text-white px-2.5 py-1 text-[9px] font-black uppercase tracking-wider cursor-pointer transition-colors"
                  >
                    {isDeleting ? "Kuting..." : "HA"}
                  </button>
                  <button
                    onClick={() => setShowDeleteConfirm(false)}
                    disabled={isDeleting}
                    className={`px-2.5 py-1 text-[9px] font-black uppercase tracking-wider cursor-pointer border ${
                      isDark ? "bg-white/5 border-white/10 text-white hover:bg-white/10" : "bg-stone-100 border-stone-200 text-stone-700 hover:bg-stone-200"
                    }`}
                  >
                    YO'Q
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Watch Redirecting Toast Notification */}
          <AnimatePresence>
            {showWatchToast && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="absolute inset-x-6 bottom-6 z-20 flex items-center gap-2 rounded-none bg-[#f5c518] text-black px-4 py-3 shadow-xl"
              >
                <Shield size={14} className="animate-pulse" />
                <span className="font-sans text-[10px] font-black uppercase tracking-wider">
                  Kino yuklanmoqda... Telegramga yo'naltirilmoqda.
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
