import React from "react";
import { useLanguage } from "../LanguageContext";
import { Button } from "./UI";
import { motion, AnimatePresence } from "motion/react";

export const Layout = ({ children }: { children: React.ReactNode }) => {
  const { language, setLanguage } = useLanguage();

  return (
    <div className="min-h-screen bg-[#07111C] text-white font-sans flex flex-col items-center p-6 pb-12 overflow-x-hidden">
      <header className="w-full max-w-md flex justify-end mb-8 pt-4">
        <Button
          variant="ghost"
          onClick={() => setLanguage(language === "es" ? "en" : "es")}
          className="text-xs uppercase tracking-widest font-bold"
        >
          {language === "es" ? "English" : "Español"}
        </Button>
      </header>

      <main className="w-full max-w-md flex-1 flex flex-col">
        <AnimatePresence mode="wait">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="flex-1 flex flex-col"
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
};
