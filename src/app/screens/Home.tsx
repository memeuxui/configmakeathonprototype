import React from "react";
import { useLanguage } from "../LanguageContext";
import { Button } from "../components/UI";
import { useNavigate } from "react-router";
import { motion } from "motion/react";

export const Home = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();

  return (
    <div className="flex-1 flex flex-col items-center justify-center text-center space-y-12">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="space-y-4"
      >
        <div className="w-20 h-20 bg-[#168AB2] rounded-3xl mx-auto flex items-center justify-center mb-6">
          <svg
            width="40"
            height="40"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="5" y="2" width="14" height="20" rx="2" ry="2" />
            <line x1="12" y1="18" x2="12.01" y2="18" />
          </svg>
        </div>
        <h1 className="text-4xl font-bold tracking-tight font-heading" style={{ fontFamily: "'Lexend Deca', sans-serif" }}>
          {t("title")}
        </h1>
        <p className="text-white/60 max-w-xs mx-auto">
          {t("es") === "es" 
            ? "Suelta el teléfono. Disfruta el momento." 
            : "Drop the phone. Enjoy the moment."}
        </p>
      </motion.div>

      <div className="w-full space-y-4 flex flex-col">
        <Button onClick={() => navigate("/create")} className="w-full text-lg h-14">
          {t("createSession")}
        </Button>
        <Button onClick={() => navigate("/join")} variant="secondary" className="w-full text-lg h-14">
          {t("joinWithCode")}
        </Button>
      </div>
    </div>
  );
};
