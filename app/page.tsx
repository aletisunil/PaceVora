"use client";

import { startTransition, useEffect, useState } from "react";
import { HelpCircle, Menu } from "lucide-react";
import { BookIcon } from "@/components/BookIcon";
import { useRsvpEngine } from "@/lib/rsvp/useRsvpEngine";
import { loadLastBook } from "@/lib/storage/bookCache";
import { ReaderDisplay } from "@/components/reader/ReaderDisplay";
import { ControlBar } from "@/components/reader/ControlBar";
import { TopProgressBar } from "@/components/reader/TopProgressBar";
import { PreviewPane } from "@/components/reader/PreviewPane";
import { PageIndicator } from "@/components/reader/PageIndicator";
import { InputPanel } from "@/components/input/InputPanel";
import { SettingsDrawer } from "@/components/settings/SettingsDrawer";
import { KeyboardShortcuts } from "@/components/KeyboardShortcuts";
import { HelpDialog } from "@/components/HelpDialog";
import { useReaderStore } from "@/store/readerStore";
import { WELCOME_TEXT, WELCOME_TITLE } from "@/lib/welcome";

export default function Home() {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const { toggle, next, prev, restart, seekTo } = useRsvpEngine();
  const title = useReaderStore((s) => s.title);
  const author = useReaderStore((s) => s.author);
  const setExtracted = useReaderStore((s) => s.setExtracted);
  const setText = useReaderStore((s) => s.setText);

  useEffect(() => {
    if (useReaderStore.getState().tokens.length > 0) return;
    let cancelled = false;
    loadLastBook().then((book) => {
      if (cancelled) return;
      if (useReaderStore.getState().tokens.length > 0) return;
      if (book) {
        startTransition(() => {
          setExtracted({
            text: book.text,
            tokens: book.tokens,
            pages: book.pages,
            title: book.title,
            author: book.author,
          });
        });
      } else {
        startTransition(() => {
          setText(WELCOME_TEXT, { title: WELCOME_TITLE });
        });
      }
    });
    return () => {
      cancelled = true;
    };
  }, [setExtracted, setText]);

  return (
    <div className="min-h-screen flex flex-col">
      <TopProgressBar />
      <header className="relative flex items-center justify-between px-4 sm:px-6 py-4">
        <button
          type="button"
          onClick={() => setSettingsOpen(true)}
          className="w-10 h-10 rounded-full border border-border bg-surface text-text-dim hover:text-text transition-colors flex items-center justify-center"
          aria-label="Open settings"
        >
          <Menu size={18} />
        </button>

        <div className="absolute left-1/2 -translate-x-1/2 text-center pointer-events-none">
          <div className="flex items-center justify-center gap-2 text-text">
            <BookIcon size={20} className="text-accent" />
            <span className="text-lg font-medium tracking-tight">PaceVora</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setHelpOpen(true)}
            className="w-10 h-10 rounded-full border border-border bg-surface text-text-dim hover:text-text transition-colors flex items-center justify-center"
            aria-label="Help"
          >
            <HelpCircle size={18} />
          </button>
        </div>
      </header>

      <main className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-6 pb-8 space-y-4">
        {(title || author) && (
          <div className="text-center px-2">
            {title && (
              <h1 className="text-base sm:text-lg text-text font-medium truncate">
                {title}
              </h1>
            )}
            {author && (
              <p className="text-xs text-text-dim mt-0.5">{author}</p>
            )}
          </div>
        )}

        <ReaderDisplay />
        <PageIndicator onJump={seekTo} />
        <PreviewPane onJump={seekTo} />
        <ControlBar
          onPlayPause={toggle}
          onNext={next}
          onPrev={prev}
          onRestart={restart}
          onSeek={seekTo}
          leftSlot={<InputPanel />}
        />
      </main>

      <SettingsDrawer
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />
      <HelpDialog open={helpOpen} onClose={() => setHelpOpen(false)} />
      <KeyboardShortcuts
        onPlayPause={toggle}
        onNext={next}
        onPrev={prev}
        onRestart={restart}
      />
    </div>
  );
}
