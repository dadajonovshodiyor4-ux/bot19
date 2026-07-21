import React, { useState } from "react";
import { Movie } from "../types";
import { PlusCircle, Sparkles, Film, AlertCircle, CheckCircle2, Globe, Eye, Video } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface ManualAddPanelProps {
  onMovieAdded: (movie: Movie) => void;
  theme?: "dark" | "light";
}

export default function ManualAddPanel({ onMovieAdded, theme = "dark" }: ManualAddPanelProps) {
  const [title, setTitle] = useState("");
  const [originalTitle, setOriginalTitle] = useState("");
  const [year, setYear] = useState<number>(new Date().getFullYear());
  const [rating, setRating] = useState<number>(8.0);
  const [genresInput, setGenresInput] = useState("");
  const [duration, setDuration] = useState("1h 45m");
  const [quality, setQuality] = useState("HD 1080p");
  const [language, setLanguage] = useState("O'zbekcha");
  const [posterUrl, setPosterUrl] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [description, setDescription] = useState("");
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [addedMovie, setAddedMovie] = useState<Movie | null>(null);

  const isDark = theme === "dark";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(false);
    setAddedMovie(null);

    if (!title.trim()) {
      setError("Kino sarlavhasi (title) bo'sh bo'lishi mumkin emas.");
      setLoading(false);
      return;
    }

    if (!videoUrl.trim()) {
      setError("Telegram yoki video havola (videoUrl) kiritilishi shart.");
      setLoading(false);
      return;
    }

    // Process genres input: split by comma and clean
    const genres = genresInput
      .split(",")
      .map((g) => g.trim())
      .filter((g) => g.length > 0);

    if (genres.length === 0) {
      genres.push("Kino");
    }

    // Default high quality poster if none provided
    const finalPosterUrl = posterUrl.trim() || "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=600";

    const payload = {
      title: title.trim(),
      originalTitle: originalTitle.trim() || title.trim(),
      year: Number(year),
      rating: Number(rating),
      genres,
      duration: duration.trim() || "Nomalum",
      quality: quality.trim() || "HD",
      language: language.trim() || "O'zbekcha",
      posterUrl: finalPosterUrl,
      videoUrl: videoUrl.trim(),
      description: description.trim() || "Kino haqida batafsil ma'lumot tez kunda taqdim etiladi."
    };

    try {
      const response = await fetch("/api/movies/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Serverda xatolik yuz berdi");
      }

      if (data.success && data.movie) {
        onMovieAdded(data.movie);
        setAddedMovie(data.movie);
        setSuccess(true);
        // Reset form
        setTitle("");
        setOriginalTitle("");
        setGenresInput("");
        setPosterUrl("");
        setVideoUrl("");
        setDescription("");
      } else {
        throw new Error("Kino qo'shish amalga oshmadi.");
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Tizimda noma'lum xatolik ro'y berdi.");
    } finally {
      setLoading(false);
    }
  };

  const autofillTemplate = (type: string) => {
    if (type === "jangari") {
      setTitle("Gladiator 2");
      setOriginalTitle("Gladiator II");
      setYear(2024);
      setRating(7.5);
      setGenresInput("Jangari, Drama, Tarixiy");
      setDuration("2h 28m");
      setQuality("FHD 1080p");
      setLanguage("O'zbekcha (Dublyaj)");
      setPosterUrl("https://images.unsplash.com/photo-1536440136628-849c177e76a1?q=80&w=600");
      setVideoUrl("https://t.me/kinolar_kanali/2");
      setDescription("Rim imperiyasining shon-sharafini tiklash va qasos olish uchun arenaga tushgan yangi qahramon taqdiri haqida epik drama.");
    } else if (type === "fantastika") {
      setTitle("Avatar: Suv Yo'li");
      setOriginalTitle("Avatar: The Way of Water");
      setYear(2022);
      setRating(8.1);
      setGenresInput("Fantastika, Sarguzasht, Jangari");
      setDuration("3h 12m");
      setQuality("UltraHD 4K");
      setLanguage("O'zbekcha (Professional)");
      setPosterUrl("https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=600");
      setVideoUrl("https://t.me/kinolar_kanali/3");
      setDescription("Pandora sayyorasining go'zal tabiati va u yerdagi suv osti qabilalari bilan birga yangi xavf-xatarlarga qarshi kurash hikoyasi.");
    }
  };

  return (
    <div className="flex flex-col gap-6" id="manual-add-panel">
      {/* Intro info box */}
      <div className={`rounded-none border p-5 shadow-2xl relative overflow-hidden backdrop-blur-md ${
        isDark ? "bg-white/5 border-white/10" : "bg-white/45 border-stone-200/50"
      }`}>
        <div className="flex items-start gap-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-none bg-[#f5c518] text-black">
            <PlusCircle size={18} />
          </div>
          <div>
            <h3 className={`font-editorial text-lg font-black tracking-tight uppercase ${
              isDark ? "text-white" : "text-stone-900"
            }`}>
              Kino Qo'shish (Manual)
            </h3>
            <p className={`mt-1 font-sans text-xs leading-relaxed font-light ${
              isDark ? "text-white/60" : "text-stone-600"
            }`}>
              Ushbu bo'lim faqat bot egasi (admin) uchun maxsus ishlab chiqilgan. Kinoning havolasi, nomi, janri va rasmiga oid barcha ma'lumotlarni o'zingiz kiritishingiz mumkin. Kiritilgan kino darhol bot bazasiga qo'shimcha qilib qo'shiladi va foydalanuvchilarga ko'rinadi.
            </p>
          </div>
        </div>
      </div>

      {/* Quick templates */}
      <div className={`rounded-none border p-4 backdrop-blur-md ${
        isDark ? "bg-white/5 border-white/10" : "bg-white/45 border-stone-200/50"
      }`}>
        <span className={`block font-sans text-[10px] uppercase tracking-wider font-bold mb-2 ${
          isDark ? "text-white/40" : "text-stone-500"
        }`}>
          Tezkor Shablonlar (Prefill):
        </span>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => autofillTemplate("jangari")}
            className={`rounded-none px-3 py-1.5 font-sans text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer border ${
              isDark ? "bg-white/5 hover:bg-white/10 text-white/80 border-white/10" : "bg-stone-50 border-stone-200 text-stone-700 hover:bg-stone-100"
            }`}
          >
            ⚔️ Jangari Shabloni
          </button>
          <button
            type="button"
            onClick={() => autofillTemplate("fantastika")}
            className={`rounded-none px-3 py-1.5 font-sans text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer border ${
              isDark ? "bg-white/5 hover:bg-white/10 text-white/80 border-white/10" : "bg-stone-50 border-stone-200 text-stone-700 hover:bg-stone-100"
            }`}
          >
            🌌 Fantastika Shabloni
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className={`rounded-none border p-5 shadow-2xl flex flex-col gap-4 backdrop-blur-md ${
          isDark ? "border-white/10 bg-white/5" : "border-stone-200/50 bg-white/45"
        }`}>
          
          {/* Main Title Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={`block font-sans text-[10px] uppercase tracking-wider font-bold mb-1.5 ${isDark ? "text-white/60" : "text-stone-600"}`}>
                Kino Nomi (O'zbekcha) *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Masalan: Uyda Yolg'iz 1"
                className={`w-full rounded-none px-3 py-2.5 font-sans text-xs border outline-none transition-all ${
                  isDark
                    ? "bg-[#050505] border-white/10 text-white focus:border-[#f5c518]/50"
                    : "bg-stone-50 border-stone-200 text-stone-900 focus:border-[#f5c518] focus:bg-white"
                }`}
              />
            </div>

            <div>
              <label className={`block font-sans text-[10px] uppercase tracking-wider font-bold mb-1.5 ${isDark ? "text-white/60" : "text-stone-600"}`}>
                Asl Nomi (Original Title)
              </label>
              <input
                type="text"
                value={originalTitle}
                onChange={(e) => setOriginalTitle(e.target.value)}
                placeholder="Masalan: Home Alone"
                className={`w-full rounded-none px-3 py-2.5 font-sans text-xs border outline-none transition-all ${
                  isDark
                    ? "bg-[#050505] border-white/10 text-white focus:border-[#f5c518]/50"
                    : "bg-stone-50 border-stone-200 text-stone-900 focus:border-[#f5c518] focus:bg-white"
                }`}
              />
            </div>
          </div>

          {/* Year and Rating */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={`block font-sans text-[10px] uppercase tracking-wider font-bold mb-1.5 ${isDark ? "text-white/60" : "text-stone-600"}`}>
                Yili (Year) *
              </label>
              <input
                type="number"
                required
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
                min={1900}
                max={2100}
                className={`w-full rounded-none px-3 py-2.5 font-mono text-xs border outline-none transition-all ${
                  isDark
                    ? "bg-[#050505] border-white/10 text-white focus:border-[#f5c518]/50"
                    : "bg-stone-50 border-stone-200 text-stone-900 focus:border-[#f5c518] focus:bg-white"
                }`}
              />
            </div>

            <div>
              <label className={`block font-sans text-[10px] uppercase tracking-wider font-bold mb-1.5 ${isDark ? "text-white/60" : "text-stone-600"}`}>
                IMDb Reytingi (Rating) *
              </label>
              <input
                type="number"
                required
                step="0.1"
                min={0}
                max={10}
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
                className={`w-full rounded-none px-3 py-2.5 font-mono text-xs border outline-none transition-all ${
                  isDark
                    ? "bg-[#050505] border-white/10 text-white focus:border-[#f5c518]/50"
                    : "bg-stone-50 border-stone-200 text-stone-900 focus:border-[#f5c518] focus:bg-white"
                }`}
              />
            </div>
          </div>

          {/* Genres (comma separated) */}
          <div>
            <label className={`block font-sans text-[10px] uppercase tracking-wider font-bold mb-1.5 ${isDark ? "text-white/60" : "text-stone-600"}`}>
              Janrlari (Vergül bilan ajrating) *
            </label>
            <input
              type="text"
              required
              value={genresInput}
              onChange={(e) => setGenresInput(e.target.value)}
              placeholder="Masalan: Komediya, Oila, Sarguzasht"
              className={`w-full rounded-none px-3 py-2.5 font-sans text-xs border outline-none transition-all ${
                isDark
                  ? "bg-[#050505] border-white/10 text-white focus:border-[#f5c518]/50"
                  : "bg-stone-50 border-stone-200 text-stone-900 focus:border-[#f5c518] focus:bg-white"
              }`}
            />
          </div>

          {/* Duration, Quality, Language */}
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className={`block font-sans text-[10px] uppercase tracking-wider font-bold mb-1.5 ${isDark ? "text-white/60" : "text-stone-600"}`}>
                Davomiyligi (Duration)
              </label>
              <input
                type="text"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="1h 43m"
                className={`w-full rounded-none px-3 py-2.5 font-sans text-xs border outline-none transition-all ${
                  isDark
                    ? "bg-[#050505] border-white/10 text-white focus:border-[#f5c518]/50"
                    : "bg-stone-50 border-stone-200 text-stone-900 focus:border-[#f5c518] focus:bg-white"
                }`}
              />
            </div>

            <div>
              <label className={`block font-sans text-[10px] uppercase tracking-wider font-bold mb-1.5 ${isDark ? "text-white/60" : "text-stone-600"}`}>
                Sifati (Quality)
              </label>
              <input
                type="text"
                value={quality}
                onChange={(e) => setQuality(e.target.value)}
                placeholder="HD 1080p"
                className={`w-full rounded-none px-3 py-2.5 font-sans text-xs border outline-none transition-all ${
                  isDark
                    ? "bg-[#050505] border-white/10 text-white focus:border-[#f5c518]/50"
                    : "bg-stone-50 border-stone-200 text-stone-900 focus:border-[#f5c518] focus:bg-white"
                }`}
              />
            </div>

            <div>
              <label className={`block font-sans text-[10px] uppercase tracking-wider font-bold mb-1.5 ${isDark ? "text-white/60" : "text-stone-600"}`}>
                Tili (Language)
              </label>
              <input
                type="text"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                placeholder="O'zbekcha"
                className={`w-full rounded-none px-3 py-2.5 font-sans text-xs border outline-none transition-all ${
                  isDark
                    ? "bg-[#050505] border-white/10 text-white focus:border-[#f5c518]/50"
                    : "bg-stone-50 border-stone-200 text-stone-900 focus:border-[#f5c518] focus:bg-white"
                }`}
              />
            </div>
          </div>

          {/* Poster URL */}
          <div>
            <label className={`block font-sans text-[10px] uppercase tracking-wider font-bold mb-1.5 ${isDark ? "text-white/60" : "text-stone-600"}`}>
              Poster Rasm URL havolasi (Poster URL)
            </label>
            <input
              type="url"
              value={posterUrl}
              onChange={(e) => setPosterUrl(e.target.value)}
              placeholder="Masalan: https://images.unsplash.com/... (Bo'sh qolsa standart rasm qo'yiladi)"
              className={`w-full rounded-none px-3 py-2.5 font-sans text-xs border outline-none transition-all ${
                isDark
                  ? "bg-[#050505] border-white/10 text-white focus:border-[#f5c518]/50"
                  : "bg-stone-50 border-stone-200 text-stone-900 focus:border-[#f5c518] focus:bg-white"
              }`}
            />
          </div>

          {/* Video URL / Bot Watch link */}
          <div>
            <label className={`block font-sans text-[10px] uppercase tracking-wider font-bold mb-1.5 ${isDark ? "text-white/60" : "text-stone-600"}`}>
              Telegram Video Havolasi (Bot Watch link) *
            </label>
            <div className="relative">
              <input
                type="text"
                required
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder="Masalan: https://t.me/c/1234567/89 yoki https://t.me/kino_bot_start?start=101"
                className={`w-full rounded-none pl-9 pr-3 py-2.5 font-sans text-xs border outline-none transition-all ${
                  isDark
                    ? "bg-[#050505] border-white/10 text-white focus:border-[#f5c518]/50"
                    : "bg-stone-50 border-stone-200 text-stone-900 focus:border-[#f5c518] focus:bg-white"
                }`}
              />
              <Video className={`absolute left-3 top-3 ${isDark ? "text-white/30" : "text-stone-400"}`} size={14} />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className={`block font-sans text-[10px] uppercase tracking-wider font-bold mb-1.5 ${isDark ? "text-white/60" : "text-stone-600"}`}>
              Kino Haqida Qisqacha Tavsif (Description)
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Film ssenariysi, syujeti haqida qisqacha o'zbek tilida yozing..."
              className={`w-full rounded-none px-3 py-2.5 font-sans text-xs border outline-none transition-all resize-none ${
                isDark
                  ? "bg-[#050505] border-white/10 text-white focus:border-[#f5c518]/50"
                  : "bg-stone-50 border-stone-200 text-stone-900 focus:border-[#f5c518] focus:bg-white"
              }`}
            />
          </div>

          {/* Feedback states */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="flex gap-2.5 rounded-none border border-red-950 bg-red-950/10 p-3 text-xs text-red-400"
              >
                <AlertCircle size={14} className="shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-white uppercase tracking-wider">Xatolik yuz berdi</p>
                  <p className="mt-0.5 font-sans text-white/70 leading-relaxed font-light">{error}</p>
                </div>
              </motion.div>
            )}

            {success && addedMovie && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="flex flex-col gap-2 rounded-none border border-emerald-950 bg-emerald-950/10 p-4 text-xs text-emerald-400"
              >
                <div className="flex gap-2.5">
                  <CheckCircle2 size={16} className="shrink-0 text-emerald-400" />
                  <div>
                    <p className="font-bold text-white uppercase tracking-wider">Muvaffaqiyatli Qo'shildi!</p>
                    <p className="mt-0.5 font-sans text-white/70 font-light leading-relaxed">
                      "{addedMovie.title}" filmi bot bazasiga muvaffaqiyatli qo'shildi va hozirda 0 ta tomosha qilish bilan boshlandi.
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Submit button */}
          <button
            type="submit"
            disabled={loading}
            className={`w-full rounded-none py-3.5 font-editorial text-xs font-black uppercase tracking-widest transition-all cursor-pointer ${
              loading
                ? "bg-stone-700 text-stone-400 cursor-not-allowed"
                : isDark
                  ? "bg-white text-black hover:bg-[#f5c518]"
                  : "bg-[#0d0d0d] text-white hover:bg-[#f5c518] hover:text-black"
            }`}
          >
            {loading ? "KINO SAQLANMOQDA..." : "KINONI BAZAGA QO'SHISH"}
          </button>
        </div>
      </form>
    </div>
  );
}
