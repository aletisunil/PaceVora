"use client";

import { useEffect, useRef, useCallback } from "react";
import { useReaderStore } from "@/store/readerStore";
import { useSettingsStore } from "@/store/settingsStore";
import { getChunkDelayMs } from "./timing";
import type { Token } from "@/types";

/**
 * RAF-driven playback. Reads settings live so changes apply to the *next* word.
 * Pause preserves remaining time so resume doesn't lose progress.
 */
export function useRsvpEngine() {
  const rafRef = useRef<number | null>(null);
  const shownAtRef = useRef<number>(0);
  const currentDelayRef = useRef<number>(0);
  const remainingRef = useRef<number | null>(null);

  const tokens = useReaderStore((s) => s.tokens);
  const index = useReaderStore((s) => s.index);
  const isPlaying = useReaderStore((s) => s.isPlaying);
  const setIndex = useReaderStore((s) => s.setIndex);
  const setPlaying = useReaderStore((s) => s.setPlaying);

  const stopRaf = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const computeDelay = useCallback(
    (startIdx: number): number => {
      const settings = useSettingsStore.getState();
      const chunk: Token[] = tokens.slice(
        startIdx,
        startIdx + settings.wordsShown,
      );
      return getChunkDelayMs(chunk, settings);
    },
    [tokens],
  );

  // Main RAF loop. Started/stopped from the isPlaying effect.
  useEffect(() => {
    if (!isPlaying) {
      stopRaf();
      return;
    }
    if (tokens.length === 0 || index >= tokens.length) {
      setPlaying(false);
      return;
    }

    // Resume with remaining time if we paused mid-word; otherwise start fresh.
    const now = performance.now();
    if (remainingRef.current !== null) {
      currentDelayRef.current = remainingRef.current;
      shownAtRef.current = now;
      remainingRef.current = null;
    } else {
      currentDelayRef.current = computeDelay(index);
      shownAtRef.current = now;
    }

    const tick = () => {
      const t = performance.now();
      const elapsed = t - shownAtRef.current;
      if (elapsed >= currentDelayRef.current) {
        const settings = useSettingsStore.getState();
        const step = Math.max(1, settings.wordsShown);
        const nextIdx = useReaderStore.getState().index + step;
        if (nextIdx >= tokens.length) {
          setIndex(tokens.length - 1);
          setPlaying(false);
          return;
        }
        setIndex(nextIdx);
        shownAtRef.current = t;
        currentDelayRef.current = computeDelay(nextIdx);
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      // Pausing: capture remaining time so resume picks up where we left off.
      if (rafRef.current !== null) {
        const t = performance.now();
        const elapsed = t - shownAtRef.current;
        const rem = currentDelayRef.current - elapsed;
        remainingRef.current = rem > 0 ? rem : null;
      }
      stopRaf();
    };
  }, [isPlaying, tokens, index, setIndex, setPlaying, computeDelay, stopRaf]);

  const toggle = useCallback(() => {
    if (useReaderStore.getState().isPlaying) {
      setPlaying(false);
      return;
    }
    if (tokens.length === 0) return;
    if (index >= tokens.length - 1) {
      remainingRef.current = null;
      setIndex(0);
    }
    setPlaying(true);
  }, [tokens.length, index, setIndex, setPlaying]);

  const next = useCallback(() => {
    const step = useSettingsStore.getState().wordsShown;
    const i = Math.min(tokens.length - 1, useReaderStore.getState().index + step);
    remainingRef.current = null;
    setIndex(i);
  }, [tokens.length, setIndex]);

  const prev = useCallback(() => {
    const step = useSettingsStore.getState().wordsShown;
    const i = Math.max(0, useReaderStore.getState().index - step);
    remainingRef.current = null;
    setIndex(i);
  }, [setIndex]);

  const restart = useCallback(() => {
    remainingRef.current = null;
    setIndex(0);
  }, [setIndex]);

  const seekTo = useCallback(
    (i: number) => {
      const clamped = Math.max(0, Math.min(tokens.length - 1, i));
      remainingRef.current = null;
      setIndex(clamped);
    },
    [tokens.length, setIndex],
  );

  return { toggle, next, prev, restart, seekTo };
}
