import React, { useState, useEffect } from "react";
import { useLanguage } from "../LanguageContext";
import { Button, Card, Badge } from "../components/UI";
import { ChevronLeft, Bug, MessageSquare, Trash2, CheckCircle, Clock } from "lucide-react";
import { useNavigate } from "react-router";

interface FeedbackItem {
  id: string;
  type: "bug" | "suggestion";
  message: string;
  timestamp: string;
  status: "pending" | "resolved";
}

export const Backoffice = () => {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [feedback, setFeedback] = useState<FeedbackItem[]>([]);

  const loadFeedback = () => {
    const data = localStorage.getItem("offthetable_feedback");
    if (data) {
      setFeedback(JSON.parse(data));
    }
  };

  useEffect(() => {
    loadFeedback();
    const interval = setInterval(loadFeedback, 2000);
    return () => clearInterval(interval);
  }, []);

  const deleteFeedback = (id: string) => {
    const updated = feedback.filter((item) => item.id !== id);
    localStorage.setItem("offthetable_feedback", JSON.stringify(updated));
    setFeedback(updated);
  };

  const toggleStatus = (id: string) => {
    const updated = feedback.map((item) =>
      item.id === id ? { ...item, status: item.status === "resolved" ? "pending" : "resolved" } : item
    );
    localStorage.setItem("offthetable_feedback", JSON.stringify(updated));
    setFeedback(updated);
  };

  const formatDate = (iso: string) => {
    const date = new Date(iso);
    return date.toLocaleDateString() + " " + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="flex-1 flex flex-col space-y-8">
      <div className="flex items-center justify-between">
        <button onClick={() => navigate("/")} className="flex items-center text-white/60 hover:text-white transition-colors">
          <ChevronLeft size={20} className="mr-1" />
          {t("es") === "es" ? "Inicio" : "Home"}
        </button>
        <Badge variant="active" className="bg-[#168AB2]/20 text-[#168AB2]">Admin Backoffice</Badge>
      </div>

      <div className="space-y-2">
        <h2 className="text-3xl font-bold font-heading" style={{ fontFamily: "'Lexend Deca', sans-serif" }}>
          Feedback Central
        </h2>
        <p className="text-white/40">Manage bugs and suggestions reported by users.</p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {feedback.length === 0 ? (
          <div className="py-20 text-center space-y-4 bg-white/5 rounded-3xl border border-dashed border-white/10">
            <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto text-white/20">
              <MessageSquare size={32} />
            </div>
            <p className="text-white/40 italic">No feedback received yet.</p>
          </div>
        ) : (
          feedback.map((item) => (
            <Card key={item.id} className={`p-6 transition-all ${item.status === 'resolved' ? 'opacity-50 grayscale' : 'border-white/10'}`}>
              <div className="flex flex-col space-y-4">
                <div className="flex justify-between items-start">
                  <div className="flex items-center space-x-3">
                    {item.type === "bug" ? (
                      <div className="w-8 h-8 bg-red-500/10 text-red-500 rounded-lg flex items-center justify-center">
                        <Bug size={18} />
                      </div>
                    ) : (
                      <div className="w-8 h-8 bg-[#168AB2]/10 text-[#168AB2] rounded-lg flex items-center justify-center">
                        <MessageSquare size={18} />
                      </div>
                    )}
                    <div>
                      <span className={`text-[10px] font-bold uppercase tracking-widest ${item.type === 'bug' ? 'text-red-500' : 'text-[#168AB2]'}`}>
                        {item.type}
                      </span>
                      <div className="flex items-center text-[10px] text-white/30 space-x-1">
                        <Clock size={10} />
                        <span>{formatDate(item.timestamp)}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button 
                      onClick={() => toggleStatus(item.id)}
                      className={`p-2 rounded-xl transition-colors ${item.status === 'resolved' ? 'bg-green-500 text-white' : 'bg-white/5 text-white/40 hover:text-white'}`}
                    >
                      <CheckCircle size={18} />
                    </button>
                    <button 
                      onClick={() => deleteFeedback(item.id)}
                      className="p-2 bg-white/5 text-white/40 hover:text-red-500 rounded-xl transition-colors"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>

                <p className="text-sm leading-relaxed text-white/80">
                  {item.message}
                </p>

                <div className="flex justify-end">
                   <Badge variant={item.status === 'resolved' ? 'default' : 'active'}>
                     {item.status === 'resolved' ? 'Resolved' : 'Pending'}
                   </Badge>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};
