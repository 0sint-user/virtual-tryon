"use client";

import { createContext, useContext, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { SessionState, TryOnSession } from "@/client/session/TryOnSession";

interface SessionContextValue {
  readonly session: TryOnSession;
  readonly state: SessionState;
}

const SessionContext = createContext<SessionContextValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session] = useState(() => new TryOnSession());

  const state = useSyncExternalStore(session.subscribe, session.snapshot, session.snapshot);

  useEffect(() => {
    void session.initialize();
    const onVisible = () => {
      if (document.visibilityState === "visible") {
        void session.pollNow();
      }
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", onVisible);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", onVisible);
    };
  }, [session]);

  useEffect(() => () => session.dispose(), [session]);

  const value = useMemo<SessionContextValue>(() => ({ session, state }), [session, state]);

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionContextValue {
  const value = useContext(SessionContext);
  if (!value) {
    throw new Error("useSession должен вызываться внутри SessionProvider");
  }
  return value;
}
