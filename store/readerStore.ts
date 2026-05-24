"use client";

import { create } from "zustand";
import { tokenize } from "@/lib/rsvp/tokenize";
import type { PageInfo } from "@/lib/extract/buildBook";
import type { Token } from "@/types";

export type { PageInfo };

interface ReaderState {
  text: string;
  title: string | null;
  author: string | null;
  tokens: Token[];
  pages: PageInfo[];
  totalPages: number;
  isPartial: boolean;
  index: number;
  isPlaying: boolean;
  setText: (text: string, meta?: { title?: string; author?: string }) => void;
  setExtracted: (payload: {
    text: string;
    tokens: Token[];
    pages: PageInfo[];
    title?: string;
    author?: string;
    isPartial?: boolean;
  }) => void;
  setIndex: (i: number) => void;
  setPlaying: (p: boolean) => void;
  clear: () => void;
}

export const useReaderStore = create<ReaderState>((set) => ({
  text: "",
  title: null,
  author: null,
  tokens: [],
  pages: [],
  totalPages: 0,
  isPartial: false,
  index: 0,
  isPlaying: false,
  setText: (text, meta) => {
    const tokens = tokenize(text);
    const pages: PageInfo[] =
      tokens.length > 0
        ? [{ startIndex: 0, endIndex: tokens.length, label: "Page 1" }]
        : [];
    set({
      text,
      tokens,
      pages,
      totalPages: pages.length,
      isPartial: false,
      index: 0,
      isPlaying: false,
      title: meta?.title ?? null,
      author: meta?.author ?? null,
    });
  },
  setExtracted: ({ text, tokens, pages, title, author, isPartial }) =>
    set((state) => ({
      text,
      tokens,
      pages,
      totalPages: pages.length,
      isPartial: isPartial ?? false,
      index: isPartial ? state.index : 0,
      isPlaying: isPartial ? state.isPlaying : false,
      title: title ?? null,
      author: author ?? null,
    })),
  setIndex: (i) => set({ index: i }),
  setPlaying: (p) => set({ isPlaying: p }),
  clear: () =>
    set({
      text: "",
      tokens: [],
      pages: [],
      totalPages: 0,
      index: 0,
      isPlaying: false,
      title: null,
      author: null,
    }),
}));
