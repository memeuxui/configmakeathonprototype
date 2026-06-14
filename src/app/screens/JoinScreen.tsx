import React, { useState } from "react";
import { useLanguage } from "../LanguageContext";
import { Button, Input } from "../components/UI";
import { useNavigate, useSearchParams } from "react-router";
import { ChevronLeft } from "lucide-react";

export const JoinScreen = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  const [code, setCode] = useState(searchParams.get("code") || "");
  const [name, setName] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code || !name) return;
    
    // Save current user name to session storage so Room component knows who we are
    sessionStorage.setItem(`offthetable_user_${code.toUpperCase()}`, name);
    navigate(`/room/${code.toUpperCase()}`);
  };

  return (
    <div className="flex-1 flex flex-col space-y-8">
      <button onClick={() => navigate(-1)} className="flex items-center text-white/60 hover:text-white transition-colors w-fit">
        <ChevronLeft size={20} className="mr-1" />
        {t("es") === "es" ? "Atrás" : "Back"}
      </button>

      <div className="space-y-2">
        <h2 className="text-3xl font-bold font-heading" style={{ fontFamily: "'Lexend Deca', sans-serif" }}>
          {t("joinWithCode")}
        </h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-4">
          <label className="text-sm font-medium text-white/60 block px-1">{t("enterCode")}</label>
          <Input
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="MESA47"
            maxLength={6}
            autoFocus
            className="text-center text-2xl tracking-[0.2em] font-bold"
          />
        </div>

        <div className="space-y-4">
          <label className="text-sm font-medium text-white/60 block px-1">{t("enterName")}</label>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="John Doe"
          />
        </div>

        <Button type="submit" className="w-full h-14 text-lg" disabled={!code || !name}>
          {t("join")}
        </Button>
      </form>
    </div>
  );
};
