import React, { useState } from "react";
import { useLanguage } from "../LanguageContext";
import { Button, Input, Badge } from "../components/UI";
import { useNavigate } from "react-router";
import { useSessionStore } from "../store";
import { ChevronLeft } from "lucide-react";

export const CreateSession = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { createSession } = useSessionStore();
  
  const [name, setName] = useState("");
  const [adminName, setAdminName] = useState("");
  const [hasDuration, setHasDuration] = useState(false);
  const [duration, setDuration] = useState("60");
  const [consequence, setConsequence] = useState("");
  const [liveRanking, setLiveRanking] = useState(true);

  const quickPicks = [
    { id: "buysDinner", label: t("buysDinner") },
    { id: "paysUber", label: t("paysUber") },
    { id: "doesDishes", label: t("doesDishes") },
    { id: "picksPlan", label: t("picksPlan") },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !consequence || !adminName) return;
    
    const durationNum = hasDuration && duration ? parseInt(duration) : undefined;
    const code = createSession(name, consequence, liveRanking, durationNum, adminName);
    
    // Save admin name to session storage
    sessionStorage.setItem(`offthetable_user_${code.toUpperCase()}`, adminName);
    
    navigate(`/room/${code}?role=host`);
  };

  return (
    <div className="flex-1 flex flex-col space-y-8">
      <button onClick={() => navigate(-1)} className="flex items-center text-white/60 hover:text-white transition-colors w-fit">
        <ChevronLeft size={20} className="mr-1" />
        {t("es") === "es" ? "Atrás" : "Back"}
      </button>

      <div className="space-y-2">
        <h2 className="text-3xl font-bold font-heading" style={{ fontFamily: "'Lexend Deca', sans-serif" }}>
          {t("createSession")}
        </h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="space-y-4">
          <label className="text-sm font-medium text-white/60 block px-1">{t("adminName")}</label>
          <Input
            value={adminName}
            onChange={(e) => setAdminName(e.target.value)}
            placeholder="Alex"
            autoFocus
          />
        </div>

        <div className="space-y-4">
          <label className="text-sm font-medium text-white/60 block px-1">{t("sessionName")}</label>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Parrillada con amigos..."
          />
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
            <span className="text-sm font-medium pr-4">{t("sessionDurationMinutes")}</span>
            <button
              type="button"
              onClick={() => setHasDuration(!hasDuration)}
              className={`w-12 h-6 rounded-full transition-colors relative ${
                hasDuration ? "bg-[#168AB2]" : "bg-white/10"
              }`}
            >
              <div
                className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
                  hasDuration ? "translate-x-6" : "translate-x-0"
                }`}
              />
            </button>
          </div>
          
          {hasDuration && (
            <div className="pt-2">
              <Input
                type="number"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="60"
                min="1"
              />
            </div>
          )}
        </div>

        <div className="space-y-4">
          <label className="text-sm font-medium text-white/60 block px-1">{t("consequence")}</label>
          <Input
            value={consequence}
            onChange={(e) => setConsequence(e.target.value)}
            placeholder={t("buysDinner")}
          />
          <div className="space-y-2">
            <span className="text-xs text-white/40 block px-1">{t("quickPicks")}</span>
            <div className="flex flex-wrap gap-2">
              {quickPicks.map((pick) => (
                <button
                  key={pick.id}
                  type="button"
                  onClick={() => setConsequence(pick.label)}
                  className="px-4 py-2 rounded-full bg-white/5 hover:bg-[#168AB2]/20 hover:text-[#168AB2] text-sm text-white/70 transition-all border-none cursor-pointer"
                >
                  {pick.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl">
          <span className="text-sm font-medium pr-4">{t("showLiveRanking")}</span>
          <button
            type="button"
            onClick={() => setLiveRanking(!liveRanking)}
            className={`w-12 h-6 rounded-full transition-colors relative ${
              liveRanking ? "bg-[#168AB2]" : "bg-white/10"
            }`}
          >
            <div
              className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${
                liveRanking ? "translate-x-6" : "translate-x-0"
              }`}
            />
          </button>
        </div>

        <Button type="submit" className="w-full h-14 text-lg" disabled={!name || !consequence || !adminName}>
          {t("create")}
        </Button>
      </form>
    </div>
  );
};
