import React, { useState } from "react";
import { Bug, Send, X, MessageSquare } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Button, Card, Input } from "./UI";
import { useLanguage } from "../LanguageContext";

export const FeedbackFab = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [type, setType] = useState<"bug" | "suggestion">("suggestion");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const { t } = useLanguage();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    // Save to local storage for the backoffice to read
    const feedbackList = JSON.parse(localStorage.getItem("offthetable_feedback") || "[]");
    const newFeedback = {
      id: Math.random().toString(36).substring(2, 9),
      type,
      message,
      timestamp: new Date().toISOString(),
      status: "pending"
    };
    localStorage.setItem("offthetable_feedback", JSON.stringify([newFeedback, ...feedbackList]));
    
    setSubmitted(true);
    setTimeout(() => {
      setIsOpen(false);
      setSubmitted(false);
      setMessage("");
    }, 2000);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="mb-4 w-72 sm:w-80"
          >
            <Card className="p-4 shadow-2xl border-white/10 bg-[#07111C]/95 backdrop-blur-xl">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold flex items-center text-sm">
                  {type === "bug" ? <Bug size={16} className="mr-2 text-red-500" /> : <MessageSquare size={16} className="mr-2 text-[#168AB2]" />}
                  {type === "bug" ? (t("es") === "es" ? "Reportar error" : "Report a bug") : (t("es") === "es" ? "Sugerencia" : "Suggestion")}
                </h3>
              </div>

              {submitted ? (
                <div className="py-8 text-center space-y-2">
                  <div className="w-12 h-12 bg-green-500/20 text-green-500 rounded-full flex items-center justify-center mx-auto">
                    <Send size={20} />
                  </div>
                  <p className="text-sm font-medium">
                    {t("es") === "es" ? "¡Gracias por tus comentarios!" : "Thanks for your feedback!"}
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="flex bg-white/5 p-1 rounded-xl">
                    <button
                      type="button"
                      onClick={() => setType("suggestion")}
                      className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
                        type === "suggestion" ? "bg-[#168AB2] text-white shadow-lg" : "text-white/40"
                      }`}
                    >
                      {t("es") === "es" ? "Sugerencia" : "Idea"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setType("bug")}
                      className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all ${
                        type === "bug" ? "bg-red-500 text-white shadow-lg" : "text-white/40"
                      }`}
                    >
                      {t("es") === "es" ? "Bug" : "Bug"}
                    </button>
                  </div>

                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={t("es") === "es" ? "Describe el problema o tu idea..." : "Describe the issue or your idea..."}
                    className="w-full h-24 bg-white/5 border border-white/10 rounded-xl p-3 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-[#168AB2]/50 transition-colors resize-none"
                    autoFocus
                  />

                  <Button type="submit" className="w-full h-10 text-sm" disabled={!message.trim()}>
                    <Send size={14} className="mr-2" />
                    {t("es") === "es" ? "Enviar" : "Send"}
                  </Button>
                </form>
              )}
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`w-14 h-14 rounded-full flex items-center justify-center shadow-2xl transition-all duration-300 hover:scale-110 active:scale-95 ${
          isOpen ? "bg-white text-black rotate-90" : "bg-[#168AB2] text-white"
        }`}
      >
        {isOpen ? <X size={24} /> : <MessageSquare size={24} />}
      </button>
    </div>
  );
};
