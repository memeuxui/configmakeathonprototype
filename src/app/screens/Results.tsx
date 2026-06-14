import React, { useEffect } from "react";
import { useParams, useNavigate } from "react-router";
import { useLanguage } from "../LanguageContext";
import { useSessionStore } from "../store";
import { Button, Card, Badge } from "../components/UI";
import { motion } from "motion/react";
import confetti from "canvas-confetti";
import { Share2, RotateCcw, Award, Frown, Clock } from "lucide-react";

export const Results = () => {
  const { code } = useParams<{ code: string }>();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { session } = useSessionStore(code);

  useEffect(() => {
    if (session?.status === "ended") {
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ["#168AB2", "#ffffff", "#07111C"]
      });
    }
  }, [session?.status]);

  if (!session) return null;

  const participants = Object.values(session.participants).sort((a, b) => a.usage - b.usage);
  const winner = participants[0];
  const loser = participants[participants.length - 1];
  const duration = session.endTime && session.startTime 
    ? Math.floor((session.endTime - session.startTime) / 1000)
    : 0;

  const formatTime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    return [h, m, s].map((v) => v.toString().padStart(2, "0")).join(":");
  };

  const handleShare = () => {
    const text = t("sharingText")
      .replace("{name}", loser.name)
      .replace("{consequence}", session.consequence);
    
    if (navigator.share) {
      navigator.share({ title: t("title"), text });
    } else {
      navigator.clipboard.writeText(text);
      alert(t("es") === "es" ? "Copiado al portapapeles" : "Copied to clipboard");
    }
  };

  return (
    <div className="flex-1 flex flex-col space-y-8 pb-8">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold font-heading" style={{ fontFamily: "'Lexend Deca', sans-serif" }}>
          {t("ranking")}
        </h2>
        <div className="flex items-center justify-center text-white/40 text-sm space-x-2">
          <Clock size={14} />
          <span>{t("sessionDuration")}: {formatTime(duration * 1000)}</span>
        </div>
      </div>

      <div className="space-y-6">
        {/* Loser Card */}
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="bg-red-500/10 border-2 border-red-500/20 p-8 text-center relative overflow-hidden">
            <Frown className="absolute -top-4 -right-4 w-24 h-24 text-red-500/10 rotate-12" />
            <span className="text-xs font-bold uppercase tracking-widest text-red-500 mb-2 block">{t("loser")}</span>
            <h3 className="text-4xl font-bold mb-4">{loser.name}</h3>
            <div className="p-4 bg-white/5 rounded-2xl mb-4">
              <p className="text-lg">
                {t("consequenceResult").replace("{consequence}", session.consequence)}
              </p>
            </div>
            <div className="flex justify-center space-x-6 text-sm">
               <div className="flex flex-col">
                  <span className="text-white/40 uppercase text-[10px] tracking-widest">{t("onPhone")}</span>
                  <span className="text-red-500 font-mono font-bold">{formatTime(loser.usage)}</span>
               </div>
               <div className="w-px bg-white/10" />
               <div className="flex flex-col">
                  <span className="text-white/40 uppercase text-[10px] tracking-widest">{t("present")}</span>
                  <span className="text-green-500 font-mono font-bold">{formatTime(loser.presentTime)}</span>
               </div>
            </div>
          </Card>
        </motion.div>

        {/* Winner Card */}
        <motion.div
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="p-6 bg-yellow-500/10 border-2 border-yellow-500/20 rounded-3xl flex items-center justify-between"
        >
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-yellow-500 rounded-2xl flex items-center justify-center text-black">
              <Award size={24} />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-yellow-500">{t("winner")}</span>
              <h4 className="text-xl font-bold">{winner.name}</h4>
            </div>
          </div>
          <div className="text-right">
             <span className="text-[10px] text-white/40 block uppercase tracking-tighter">{t("onPhone")}</span>
             <span className="font-mono font-bold text-yellow-500">{formatTime(winner.usage)}</span>
          </div>
        </motion.div>

        {/* Full Ranking */}
        <div className="space-y-3">
          {participants.slice(1, -1).length > 0 && (
             <h3 className="text-sm font-bold text-white/40 uppercase tracking-widest px-2">Others</h3>
          )}
          {participants.slice(1, -1).map((p, idx) => (
            <div key={p.name} className="p-4 bg-white/5 rounded-2xl flex flex-col space-y-2">
              <div className="flex justify-between items-center">
                <div className="flex items-center space-x-3">
                  <span className="text-white/20 font-bold">{idx + 2}</span>
                  <span className="font-medium">{p.name}</span>
                </div>
                <span className="font-mono text-white/60 text-xs">{formatTime(p.usage)} (Phone)</span>
              </div>
              <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden flex">
                 <div 
                   className="h-full bg-red-500" 
                   style={{ width: `${(p.usage / (p.usage + p.presentTime || 1)) * 100}%` }} 
                 />
                 <div 
                   className="h-full bg-green-500" 
                   style={{ width: `${(p.presentTime / (p.usage + p.presentTime || 1)) * 100}%` }} 
                 />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-3 pt-4">
        <Button onClick={handleShare} variant="outline" className="w-full h-14">
          <Share2 size={18} className="mr-2" />
          {t("share")}
        </Button>
        <Button onClick={() => navigate("/")} variant="ghost" className="w-full h-14">
          <RotateCcw size={18} className="mr-2" />
          {t("newSession")}
        </Button>
      </div>
    </div>
  );
};
