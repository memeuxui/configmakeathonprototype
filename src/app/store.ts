import { useState, useEffect, useCallback } from "react";

export interface Participant {
  name: string;
  usage: number; // Time spent "off" the table (on phone)
  presentTime: number; // Time spent "on" the table (present)
  lastUpdate: number;
}

export interface SessionData {
  name: string;
  consequence: string;
  liveRanking: boolean;
  duration?: number; // Optional session length in minutes
  status: "waiting" | "active" | "ended";
  startTime?: number;
  endTime?: number;
  participants: { [name: string]: Participant };
}

const STORAGE_PREFIX = "offthetable_session_";

export const useSessionStore = (code?: string) => {
  const [session, setSession] = useState<SessionData | null>(null);

  const loadSession = useCallback(() => {
    if (!code) return;
    const data = localStorage.getItem(STORAGE_PREFIX + code.toUpperCase());
    if (data) {
      setSession(JSON.parse(data));
    } else {
      setSession(null);
    }
  }, [code]);

  useEffect(() => {
    loadSession();
    const handleStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_PREFIX + code?.toUpperCase()) {
        loadSession();
      }
    };
    window.addEventListener("storage", handleStorage);
    const interval = setInterval(loadSession, 1000);
    return () => {
      window.removeEventListener("storage", handleStorage);
      clearInterval(interval);
    };
  }, [code, loadSession]);

  const saveSession = (data: SessionData) => {
    if (!code) return;
    localStorage.setItem(STORAGE_PREFIX + code.toUpperCase(), JSON.stringify(data));
    setSession(data);
  };

  const createSession = (name: string, consequence: string, liveRanking: boolean, duration?: number, adminName?: string) => {
    const newCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    const participants: { [name: string]: Participant } = {};
    
    if (adminName) {
      participants[adminName] = { 
        name: adminName, 
        usage: 0, 
        presentTime: 0, 
        lastUpdate: Date.now() 
      };
    }

    const newSession: SessionData = {
      name,
      consequence,
      liveRanking,
      duration,
      status: "waiting",
      participants,
    };
    localStorage.setItem(STORAGE_PREFIX + newCode, JSON.stringify(newSession));
    return newCode;
  };

  const joinSession = (participantName: string) => {
    if (!session || !code) return false;
    const updatedParticipants = {
      ...session.participants,
      [participantName]: { 
        name: participantName, 
        usage: 0, 
        presentTime: 0, 
        lastUpdate: Date.now() 
      },
    };
    saveSession({ ...session, participants: updatedParticipants });
    return true;
  };

  const updateStats = (participantName: string, additionalUsage: number, additionalPresence: number) => {
    if (!session || !code || session.status !== "active") return;
    const participant = session.participants[participantName];
    if (!participant) return;

    const updatedParticipants = {
      ...session.participants,
      [participantName]: {
        ...participant,
        usage: participant.usage + additionalUsage,
        presentTime: participant.presentTime + additionalPresence,
        lastUpdate: Date.now(),
      },
    };
    saveSession({ ...session, participants: updatedParticipants });
  };

  const startSession = () => {
    if (!session || !code) return;
    saveSession({ ...session, status: "active", startTime: Date.now() });
  };

  const endSession = () => {
    if (!session || !code) return;
    saveSession({ ...session, status: "ended", endTime: Date.now() });
  };

  return {
    session,
    createSession,
    joinSession,
    updateStats,
    startSession,
    endSession,
    refresh: loadSession
  };
};
