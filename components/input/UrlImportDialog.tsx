"use client";

import { useEffect, useRef, useState } from "react";
import { Link2, Loader2, X } from "lucide-react";
import { useReaderStore } from "@/store/readerStore";
import type { ExtractResult } from "@/types";
import { cn } from "@/lib/utils";

interface UrlImportDialogProps {
  onClose: () => void;
}

export function UrlImportDialog({ onClose }: UrlImportDialogProps) {
  const setText = useReaderStore((s) => s.setText);
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const t = setTimeout(() => inputRef.current?.focus(), 50);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const data: ExtractResult & { error?: string } = await res.json();
      if (!res.ok || !("text" in data)) {
        setError(data.error || "Could not import that page.");
        return;
      }
      setText(data.text, { title: data.title, author: data.author });
      setUrl("");
      onClose();
    } catch {
      setError("Network error.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start sm:items-center justify-center bg-black/60 px-4 pt-24 sm:pt-0"
      onClick={onClose}
      aria-hidden
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Import article by URL"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 space-y-4"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Link2 size={18} className="text-accent" />
            <h2 className="text-lg font-medium text-text">Import article</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-text-dim hover:text-text"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>
        <p className="text-sm text-text-dim">
          Paste a link to an article. We&apos;ll fetch and extract just the
          reading content.
        </p>

        <form onSubmit={submit} className="space-y-3">
          <input
            ref={inputRef}
            type="url"
            value={url}
            required
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://example.com/article"
            className="w-full rounded-lg bg-surface-2 border border-border px-3 py-2.5 text-sm text-text placeholder:text-text-dim"
          />
          {error && (
            <div className="text-sm rounded-lg border border-border bg-surface-2 px-3 py-2">
              <div className="text-text">{error}</div>
              <div className="text-text-dim mt-1 text-xs">
                Some pages block bots or require JavaScript. Try pasting the
                text directly instead.
              </div>
            </div>
          )}
          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 text-sm text-text-dim hover:text-text rounded-md"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !url.trim()}
              className={cn(
                "px-4 py-1.5 text-sm rounded-md bg-accent text-bg font-medium",
                "disabled:opacity-50 flex items-center gap-2",
              )}
            >
              {loading && <Loader2 size={14} className="animate-spin" />}
              {loading ? "Fetching…" : "Import"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
