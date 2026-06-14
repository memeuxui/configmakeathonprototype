import React, { useEffect, useState, useRef } from "react";
import { useParams, useSearchParams, useNavigate } from "react-router";
import { useLanguage } from "../LanguageContext";
import { useSessionStore } from "../store";
import { Button, Card, Badge } from "../components/UI";
import { QRCodeSVG } from "qrcode.react";
import { motion } from "motion/react";
import { Clock, Users, ShieldAlert, Award } from "lucide-react";

export const Room = () => {
  const { code } = useParams<{ code: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { session, joinSession, updateStats, startSession, endSession } = useSessionStore(code);

  const isHost = searchParams.get("role") === "host";
  const userName = sessionStorage.getItem(`offthetable_user_${code?.toUpperCase()}`);
  const [isJoined, setIsJoined] = useState(false);
  const [sessionTime, setSessionTime] = useState(0);
  
  // Usage tracking state
  const lastCheckRef = useRef<number>(Date.now());

  // Handle joining for participants
  useEffect(() => {
    if (userName && session && !isJoined) {
      if (!session.participants[userName]) {
        joinSession(userName);
      }
      setIsJoined(true);
    }
  }, [userName, session, isJoined, joinSession]);

  // Auto-end if duration reached
  useEffect(() => {
    if (session?.status === "active" && session.duration && session.startTime) {
      const elapsedMinutes = (Date.now() - session.startTime) / 60000;
      if (elapsedMinutes >= session.duration) {
        endSession();
      }
    }
  }, [session?.status, session?.duration, session?.startTime, endSession]);

  // Handle Session Status Changes
  useEffect(() => {
    if (session?.status === "ended") {
      navigate(`/results/${code}`);
    }
  }, [session?.status, navigate, code]);

  // Session Timer (Visual only)
  useEffect(() => {
    if (session?.status === "active" && session.startTime) {
      const interval = setInterval(() => {
        setSessionTime(Math.floor((Date.now() - session.startTime!) / 1000));
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [session?.status, session?.startTime]);

  // Stats Tracking API (Active participants)
  useEffect(() => {
    if (session?.status !== "active" || !userName) return;

    const pulseInterval = setInterval(() => {
      const now = Date.now();
      const delta = now - lastCheckRef.current;
      lastCheckRef.current = now;

      if (document.hidden) {
        updateStats(userName, delta, 0);
      } else {
        updateStats(userName, 0, delta);
      }
    }, 2000); // Pulse every 2 seconds to be accurate but not heavy

    return () => {
      clearInterval(pulseInterval);
    };
  }, [session?.status, userName, updateStats]);

  if (!session) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center space-y-4">
        <p className="text-white/40">Loading session...</p>
      </div>
    );
  }

  const formatTime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    return [h, m, s].map((v) => v.toString().padStart(2, "0")).join(":");
  };

  const participants = Object.values(session.participants).sort((a, b) => a.usage - b.usage);
  const myData = userName ? session.participants[userName] : null;
  const joinUrl = `${window.location.origin}/join?code=${code}`;

  // --- WAITING VIEW ---
  if (session.status === "waiting") {
    return (
      <div className="flex-1 flex flex-col space-y-8">
        <div className="text-center space-y-2">
          <Badge variant="active" className="mb-2">{session.name}</Badge>
          <h2 className="text-sm font-medium text-white/40 uppercase tracking-widest">{t("roomCode")}</h2>
          <div className="text-6xl font-bold tracking-tighter text-[#168AB2]" style={{ fontFamily: "'Lexend Deca', sans-serif" }}>
            {code}
          </div>
          {session.duration && (
            <div className="text-white/40 text-sm">{session.duration} min</div>
          )}
        </div>

        <div className="space-y-8">
          {isHost && (
            <Card className="flex flex-col items-center p-8 space-y-4">
              <div className="bg-white p-4 rounded-2xl">
                <QRCodeSVG value={joinUrl} size={180} />
              </div>
              <p className="text-sm text-white/60">{t("scanToJoin")}</p>
            </Card>
          )}

          <div className="space-y-4">
            <div className="flex justify-between items-center px-1">
              <h3 className="font-bold flex items-center">
                <Users size={18} className="mr-2 text-[#168AB2]" />
                {t("participants")}
              </h3>
              <span className="text-white/40 text-sm">{participants.length}</span>
            </div>
            <div className="space-y-2">
              {participants.map((p) => (
                <motion.div
                  key={p.name}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="p-4 bg-white/5 rounded-2xl flex justify-between items-center"
                >
                  <span className="font-medium">{p.name} {p.name === userName && "(You)"}</span>
                  <Badge>{p.name === userName ? "Admin" : "Ready"}</Badge>
                </motion.div>
              ))}
            </div>
          </div>

          {isHost ? (
            <Button
              onClick={startSession}
              disabled={participants.length < 2}
              className="w-full h-14 text-lg mt-8"
            >
              {participants.length < 2 ? t("needMorePlayers") : t("startSession")}
            </Button>
          ) : (
            <div className="text-center py-8 space-y-4">
              <div className="w-12 h-12 border-3 border-[#168AB2] border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-white/40 font-medium">{t("waitingForHost")}</p>
            </div>
          )}
        </div>
      </div>
    );
  }

  // --- ACTIVE TRACKING VIEW ---
  return (
    <div className="flex-1 flex flex-col space-y-8">
      <div className="text-center space-y-2">
        <Badge className="bg-[#168AB2]/10 text-[#168AB2]">{session.name}</Badge>
        <div className="flex flex-col items-center pt-4">
          <span className="text-xs text-white/40 uppercase tracking-widest mb-1">{t("sessionTimer")}</span>
          <div className="text-5xl font-mono font-bold">{formatTime(sessionTime * 1000)}</div>
          {session.duration && (
            <span className="text-xs text-white/20 mt-1">/ {session.duration}:00</span>
          )}
        </div>
      </div>

      <Card className="bg-red-500/10 border-none p-6 text-center space-y-3">
        <ShieldAlert className="mx-auto text-red-500" size={32} />
        <h3 className="text-xl font-bold text-red-500">{t("dontLeave")}</h3>
      </Card>

      <div className="grid grid-cols-1 gap-4">
        {myData && (
          <div className="p-6 bg-white/5 rounded-3xl border-2 border-[#168AB2]/20">
             <div className="flex justify-around text-center">
                <div>
                  <span className="text-[10px] text-white/40 uppercase block mb-1">{t("present")}</span>
                  <span className="text-2xl font-bold text-green-500">{formatTime(myData.presentTime)}</span>
                </div>
                <div className="w-px bg-white/10" />
                <div>
                  <span className="text-[10px] text-white/40 uppercase block mb-1">{t("onPhone")}</span>
                  <span className="text-2xl font-bold text-red-500">{formatTime(myData.usage)}</span>
                </div>
             </div>
          </div>
        )}

        {(session.liveRanking || isHost) && (
          <div className="space-y-4 pt-4">
            <h3 className="font-bold flex items-center px-1">
              <Award size={18} className="mr-2 text-[#168AB2]" />
              {t("leaderboard")}
            </h3>
            <div className="space-y-2">
              {participants.map((p, idx) => (
                <div
                  key={p.name}
                  className={`p-4 rounded-2xl flex justify-between items-center transition-all ${
                    p.name === userName ? "bg-[#168AB2]/20 ring-1 ring-[#168AB2]/50" : "bg-white/5"
                  }`}
                >
                  <div className="flex items-center space-x-4">
                    <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                      idx === 0 ? "bg-yellow-500 text-black" : "bg-white/10"
                    }`}>
                      {idx + 1}
                    </span>
                    <span className="font-medium truncate max-w-[120px]">{p.name} {p.name === userName && "(You)"}</span>
                  </div>
                  <div className="text-right">
                    <span className="font-mono text-red-500 text-sm font-bold block">{formatTime(p.usage)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {isHost && (
        <Button onClick={endSession} className="bg-red-500 active:bg-red-600 w-full h-14 text-lg mt-auto">
          {t("es") === "es" ? "Finalizar reunión" : "End session"}
        </Button>
      )}
    </div>
  );
};
