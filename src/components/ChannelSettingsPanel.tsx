import React, { useState, useEffect } from "react";
import { Settings, CheckCircle2, AlertCircle, RefreshCw, HelpCircle, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface ChannelSettingsPanelProps {
  theme?: "dark" | "light";
  onConfigUpdated?: () => void;
}

export default function ChannelSettingsPanel({ theme = "dark", onConfigUpdated }: ChannelSettingsPanelProps) {
  const [channelUsername, setChannelUsername] = useState("kino_uz_channel");
  const [updateExisting, setUpdateExisting] = useState(true);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const isDark = theme === "dark";

  useEffect(() => {
    fetchConfig();
  }, []);

  const fetchConfig = async () => {
    setFetching(true);
    setError(null);
    try {
      const response = await fetch("/api/config");
      if (response.ok) {
        const data = await response.json();
        if (data.telegramChannelUsername) {
          setChannelUsername(data.telegramChannelUsername);
        }
      } else {
        throw new Error("Sozlamalarni yuklab bo'lmadi");
      }
    } catch (err: any) {
      console.error(err);
      setError("Tizim sozlamalarini yuklashda xatolik ro'y berdi.");
    } finally {
      setFetching(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!channelUsername.trim()) {
      setError("Telegram kanal nomi bo'sh bo'lishi mumkin emas.");
      return;
    }

    setLoading(true);
    setError(null);
    setSuccessMsg(null);

    try {
      const response = await fetch("/api/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          telegramChannelUsername: channelUsername.trim(),
          updateExistingLinks: updateExisting,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Server xatosi");
      }

      setChannelUsername(data.config.telegramChannelUsername);
      setSuccessMsg(data.message || "Kanal sozlamalari muvaffaqiyatli saqlandi!");
      
      if (onConfigUpdated) {
        onConfigUpdated();
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Sozlamalarni saqlashda xatolik yuz berdi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6" id="channel-settings-panel">
      {/* Intro Box */}
      <div className={`rounded-none border p-5 shadow-2xl relative overflow-hidden backdrop-blur-md ${
        isDark ? "bg-white/5 border-white/10" : "bg-white/45 border-stone-200/50"
      }`}>
        <div className="flex items-start gap-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-none bg-[#f5c518] text-black">
            <Settings size={18} />
          </div>
          <div>
            <h3 className={`font-editorial text-lg font-black tracking-tight uppercase ${
              isDark ? "text-white" : "text-stone-900"
            }`}>
              Kanal va Bot Sozlamalari
            </h3>
            <p className={`mt-1 font-sans text-xs leading-relaxed font-light ${
              isDark ? "text-white/60" : "text-stone-600"
            }`}>
              Ushbu bo'limda kinolarni o'zingizning shaxsiy Telegram kanalingizga ulashingiz mumkin. Kanal nomini o'zgartirsangiz, barcha kinolarning havolalari avtomatik tarzda yangi kanalingizdagi postlarga yo'naltiriladi!
            </p>
          </div>
        </div>
      </div>

      {fetching ? (
        <div className="flex items-center justify-center py-12 gap-2 text-xs font-mono uppercase text-[#f5c518]">
          <RefreshCw className="animate-spin" size={14} />
          <span>Yuklanmoqda...</span>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className={`rounded-none border p-5 shadow-2xl flex flex-col gap-4 backdrop-blur-md ${
            isDark ? "border-white/10 bg-white/5" : "border-stone-200/50 bg-white/45"
          }`}>
            
            {/* Input field */}
            <div>
              <label className={`block font-sans text-[10px] uppercase tracking-wider font-bold mb-1.5 ${isDark ? "text-white/60" : "text-stone-600"}`}>
                Telegram Kanal Nomini yoki Havolasini Kiriting *
              </label>
              <div className="flex gap-2">
                <div className={`flex items-center border px-3 py-2 text-xs font-mono font-bold ${
                  isDark ? "bg-[#050505] border-white/10 text-white/50" : "bg-stone-150 border-stone-200 text-stone-500"
                }`}>
                  t.me/
                </div>
                <input
                  type="text"
                  required
                  value={channelUsername}
                  onChange={(e) => setChannelUsername(e.target.value)}
                  placeholder="Masalan: mening_kinolarim"
                  className={`flex-1 rounded-none px-3 py-2.5 font-sans text-xs border outline-none transition-all ${
                    isDark
                      ? "bg-[#050505] border-white/10 text-white focus:border-[#f5c518]/50"
                      : "bg-stone-50 border-stone-200 text-stone-900 focus:border-[#f5c518] focus:bg-white"
                  }`}
                />
              </div>
              <p className={`mt-1.5 font-sans text-[10px] leading-relaxed font-light ${
                isDark ? "text-white/40" : "text-stone-500"
              }`}>
                Tizim avtomatik tozalaydi. Masalan: <code className="font-mono bg-black/10 px-1">@mening_kanal</code> yoki <code className="font-mono bg-black/10 px-1">https://t.me/mening_kanal</code> kiritilsa ham <code className="font-mono bg-[#f5c518]/10 text-[#f5c518] px-1 font-bold">mening_kanal</code> holiga keltiriladi.
              </p>
            </div>

            {/* Mass update Option */}
            <div className={`border p-3.5 flex items-start gap-3 rounded-none ${
              isDark ? "bg-black/30 border-white/5" : "bg-stone-50 border-stone-200"
            }`}>
              <input
                type="checkbox"
                id="update-existing"
                checked={updateExisting}
                onChange={(e) => setUpdateExisting(e.target.checked)}
                className="mt-1 h-3.5 w-3.5 accent-[#f5c518]"
              />
              <div>
                <label htmlFor="update-existing" className={`block font-sans text-[10px] font-black uppercase tracking-wider cursor-pointer ${
                  isDark ? "text-white" : "text-stone-900"
                }`}>
                  Mavjud barcha kinolarni ham ushbu kanalga o'tkazish
                </label>
                <p className={`mt-1 font-sans text-[10px] leading-relaxed font-light ${
                  isDark ? "text-white/50" : "text-stone-600"
                }`}>
                  Agarda buni yoqsangiz, ma'lumotlar bazasidagi hozirgacha bor bo'lgan barcha kinolarning post havolalari (masalan: <code className="font-mono">t.me/kino_uz_channel/103</code>) yangi kanalingizga (masalan: <code className="font-mono text-[#f5c518]">t.me/yangi_kanal/103</code>) moslashtirilib yangilanadi.
                </p>
              </div>
            </div>

            {/* Step-by-step instructions */}
            <div className={`border p-4 rounded-none ${
              isDark ? "border-white/5 bg-black/15" : "border-stone-150 bg-stone-100/40"
            }`}>
              <h4 className={`font-display font-black text-[9px] uppercase tracking-[0.15em] flex items-center gap-1 mb-2.5 ${
                isDark ? "text-white/40" : "text-stone-500"
              }`}>
                <HelpCircle size={12} className="text-[#f5c518]" />
                Kanalni qanday ulayman? (Yo'riqnoma)
              </h4>
              <ul className={`font-sans text-[10px] leading-relaxed flex flex-col gap-2 font-light ${
                isDark ? "text-white/70" : "text-stone-700"
              }`}>
                <li className="flex gap-2">
                  <span className="text-[#f5c518] font-bold">1.</span>
                  <span>O'zingizga tegishli bo'lgan ommaviy (public) Telegram kanal oching yoki mavjudidan foydalaning.</span>
                </li>
                <li className="flex gap-2">
                  <span className="text-[#f5c518] font-bold">2.</span>
                  <span>Kanal sozlamalaridan uning ommaviy havolasini belgilang (Masalan: <code className="font-mono font-bold">@mening_kanal</code>).</span>
                </li>
                <li className="flex gap-2">
                  <span className="text-[#f5c518] font-bold">3.</span>
                  <span>Kinolar faylini kanalingizga joylang. Har bir joylangan film postining havolasidan uning ID raqamini ko'rishingiz mumkin (Masalan: <code className="font-mono">t.me/mening_kanal/103</code> dagi <code className="font-mono font-bold">103</code>).</span>
                </li>
                <li className="flex gap-2">
                  <span className="text-[#f5c518] font-bold">4.</span>
                  <span>Ushbu sozlamalarga o'sha kanalingiz nomini kiriting va saqlash tugmasini bosing! Endi botingizdagi "Tomosha qilish" tugmalari sizning yangi kanalingiz postlariga yo'naltiriladi!</span>
                </li>
              </ul>
            </div>

            {/* Error & Success Feedback banners */}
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

              {successMsg && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="flex gap-2.5 rounded-none border border-emerald-950 bg-emerald-950/10 p-3 text-xs text-emerald-400"
                >
                  <CheckCircle2 size={14} className="shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-white uppercase tracking-wider">Muvaffaqiyatli saqlandi!</p>
                    <p className="mt-0.5 font-sans text-white/70 leading-relaxed font-light">{successMsg}</p>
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
              {loading ? "SOZLAMALAR SAQLANMOQDA..." : "KANAL SOZLAMALARINI SAQLASH"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
