import { useState, useEffect, useCallback, useRef } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

export interface Participant {
  name: string;
  usage: number;
  presentTime: number;
  lastUpdate: number;
}

export interface SessionData {
  name: string;
  consequence: string;
  liveRanking: boolean;
  duration?: number;
  status: "waiting" | "active" | "ended";
  startTime?: number;
  endTime?: number;
  participants: { [name: string]: Participant };
}

export const useSessionStore = (code?: string) => {
  const [session, setSession] = useState<SessionData | null>(null);
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  const loadSession = useCallback(async () => {
    if (!code) return;
    const { data } = await supabase
      .from("sessions")
      .select("data")
      .eq("code", code.toUpperCase())
      .single();
    setSession(data ? (data.data as SessionData) : null);
  }, [code]);

  useEffect(() => {
    if (!code) return;

    loadSession();

    const channel = supabase
      .channel(`session:${code.toUpperCase()}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "sessions",
          filter: `code=eq.${code.toUpperCase()}`,
        },
        (payload) => {
          if (payload.new && "data" in payload.new) {
            setSession(payload.new.data as SessionData);
          }
        }
      )
      .subscribe();

    channelRef.current = channel;

    // Fallback polling every 2s in case realtime isn't enabled on the table
    const interval = setInterval(loadSession, 2000);

    return () => {
      supabase.removeChannel(channel);
      clearInterval(interval);
    };
  }, [code, loadSession]);

  const saveSession = async (data: SessionData) => {
    if (!code) return;
    await supabase
      .from("sessions")
      .upsert({ code: code.toUpperCase(), data, updated_at: new Date().toISOString() });
    setSession(data);
  };

  const createSession = async (
    name: string,
    consequence: string,
    liveRanking: boolean,
    duration?: number,
    adminName?: string
  ): Promise<string> => {
    const newCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    const participants: { [name: string]: Participant } = {};

    if (adminName) {
      participants[adminName] = {
        name: adminName,
        usage: 0,
        presentTime: 0,
        lastUpdate: Date.now(),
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

    await supabase
      .from("sessions")
      .insert({ code: newCode, data: newSession });

    return newCode;
  };

  const joinSession = async (participantName: string) => {
    if (!session || !code) return false;
    const updatedParticipants = {
      ...session.participants,
      [participantName]: {
        name: participantName,
        usage: 0,
        presentTime: 0,
        lastUpdate: Date.now(),
      },
    };
    await saveSession({ ...session, participants: updatedParticipants });
    return true;
  };

  const updateStats = async (
    participantName: string,
    additionalUsage: number,
    additionalPresence: number
  ) => {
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
    await saveSession({ ...session, participants: updatedParticipants });
  };

  const startSession = async () => {
    if (!session || !code) return;
    await saveSession({ ...session, status: "active", startTime: Date.now() });
  };

  const endSession = async () => {
    if (!session || !code) return;
    await saveSession({ ...session, status: "ended", endTime: Date.now() });
  };

  return {
    session,
    createSession,
    joinSession,
    updateStats,
    startSession,
    endSession,
    refresh: loadSession,
  };
};
