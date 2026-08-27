"use client";

import { useEffect, useMemo, useState } from "react";
import { SerializedError } from "@/core/errors/AppError";
import { LoadedImage, RemoteImageLoader } from "@/client/session/RemoteImageLoader";

export const RemoteImagePhase = {
  Loading: "loading",
  Ready: "ready",
  Failed: "failed",
} as const;

export type RemoteImagePhase = (typeof RemoteImagePhase)[keyof typeof RemoteImagePhase];

interface LoadSnapshot {
  readonly key: string;
  readonly phase: RemoteImagePhase;
  readonly url: string | null;
  readonly error: SerializedError | null;
}

export interface RemoteImageState {
  readonly phase: RemoteImagePhase;
  readonly url: string | null;
  readonly error: SerializedError | null;
  readonly retry: () => void;
}

export function useRemoteImage(sourceUrl: string | undefined): RemoteImageState {
  const loader = useMemo(() => new RemoteImageLoader(), []);
  const [attempt, setAttempt] = useState(0);
  const [snapshot, setSnapshot] = useState<LoadSnapshot | null>(null);
  const key = `${sourceUrl ?? ""}#${attempt}`;

  useEffect(() => {
    if (!sourceUrl) {
      return;
    }

    let loaded: LoadedImage | null = null;
    const controller = new AbortController();

    void loader.load(sourceUrl, controller.signal).then((outcome) => {
      if (controller.signal.aborted) {
        outcome.match({ ok: (image) => image.release(), err: () => undefined });
        return;
      }
      outcome.match({
        ok: (image) => {
          loaded = image;
          setSnapshot({ key, phase: RemoteImagePhase.Ready, url: image.objectUrl, error: null });
        },
        err: (failure) => {
          setSnapshot({ key, phase: RemoteImagePhase.Failed, url: null, error: failure.toJSON() });
        },
      });
    });

    return () => {
      controller.abort();
      loaded?.release();
    };
  }, [loader, sourceUrl, key]);

  const current = snapshot?.key === key ? snapshot : null;

  return {
    phase: current?.phase ?? RemoteImagePhase.Loading,
    url: current?.url ?? null,
    error: current?.error ?? null,
    retry: () => setAttempt((value) => value + 1),
  };
}
