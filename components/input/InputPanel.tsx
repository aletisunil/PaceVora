"use client";

import { startTransition, useRef, useState } from "react";
import { ClipboardPaste, FileUp, Link2, Loader2 } from "lucide-react";
import { useReaderStore } from "@/store/readerStore";
import { UrlImportDialog } from "./UrlImportDialog";
import { PasteDialog } from "./PasteDialog";
import { extractEpubInBrowser, type EpubResult } from "@/lib/extract/epubClient";
import { extractPdfInBrowser, type PdfResult } from "@/lib/extract/pdfClient";
import { extractDocxInBrowser, type DocxResult } from "@/lib/extract/docxClient";
import { saveLastBook } from "@/lib/storage/bookCache";
import { cn } from "@/lib/utils";

const MAX_FILE_BYTES = 25 * 1024 * 1024;

export function InputPanel() {
  const setText = useReaderStore((s) => s.setText);
  const setExtracted = useReaderStore((s) => s.setExtracted);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [urlOpen, setUrlOpen] = useState(false);
  const [pasteOpen, setPasteOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState<{ current: number; total: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    setError(null);

    const name = f.name.toLowerCase();
    const isPlainText =
      name.endsWith(".txt") ||
      name.endsWith(".md") ||
      f.type.startsWith("text/");
    const isEpub =
      name.endsWith(".epub") ||
      f.type === "application/epub+zip" ||
      f.type === "application/epub";
    const isPdf = name.endsWith(".pdf") || f.type === "application/pdf";
    const isDocx =
      name.endsWith(".docx") ||
      f.type ===
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
    const isLegacyDoc = name.endsWith(".doc") && !isDocx;

    if (isPlainText) {
      const text = await f.text();
      setText(text, { title: stripExt(f.name) });
      return;
    }

    if (isLegacyDoc) {
      setError("Legacy .doc files aren't supported. Please save as .docx.");
      return;
    }

    if (!isEpub && !isPdf && !isDocx) {
      setError(`Unsupported file type: ${f.name}`);
      return;
    }

    if (f.size > MAX_FILE_BYTES) {
      setError("File too large (max 25 MB).");
      return;
    }

    setLoading(true);
    setProgress({ current: 0, total: 0 });

    try {
      const onProgress = (current: number, total: number) =>
        setProgress({ current, total });

      const apply = (
        res: PdfResult | EpubResult | DocxResult,
        isPartial: boolean,
      ) => {
        const richTitle = (res as EpubResult).title;
        const richAuthor = (res as EpubResult).author;
        const title = richTitle || stripExt(f.name);
        startTransition(() => {
          setExtracted({
            text: res.text,
            tokens: res.tokens,
            pages: res.pages,
            title,
            author: richAuthor,
            isPartial,
          });
        });
        return { title, author: richAuthor };
      };

      const streamHandlers = {
        onMeta: (m: { totalPages: number }) =>
          setProgress({ current: 0, total: m.totalPages }),
        onProgress,
        onPartial: (r: PdfResult | EpubResult | DocxResult) => {
          apply(r, true);
          setLoading(false);
        },
      };

      const handle = isEpub
        ? extractEpubInBrowser(f, streamHandlers)
        : isDocx
          ? extractDocxInBrowser(f, streamHandlers)
          : extractPdfInBrowser(f, streamHandlers);
      const result = await handle.done;

      if (result.totalChars < 20) {
        throw new Error(
          isPdf
            ? "No readable text found in PDF (it may be scanned images)."
            : isDocx
              ? "No readable text found in DOCX."
              : "No readable text found in EPUB.",
        );
      }

      const { title, author } = apply(result, false);

      void saveLastBook({
        name: f.name,
        title,
        author,
        text: result.text,
        tokens: result.tokens,
        pages: result.pages,
        savedAt: Date.now(),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to read file");
    } finally {
      setLoading(false);
      setProgress(null);
    }
  };

  const buttonCls = cn(
    "flex items-center gap-2 rounded-full border border-border bg-surface-2",
    "px-4 py-2 text-sm text-text-dim hover:text-text transition-colors",
    "disabled:opacity-50 disabled:cursor-not-allowed",
  );

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={() => fileRef.current?.click()}
        disabled={loading}
        className={buttonCls}
      >
        {loading ? (
          <Loader2 size={15} className="animate-spin" />
        ) : (
          <FileUp size={15} />
        )}
        {loading ? "Loading…" : "Upload"}
      </button>
      <button
        type="button"
        onClick={() => setPasteOpen(true)}
        className={buttonCls}
      >
        <ClipboardPaste size={15} />
        Paste
      </button>
      <button
        type="button"
        onClick={() => setUrlOpen(true)}
        className={buttonCls}
      >
        <Link2 size={15} />
        URL
      </button>
      <input
        ref={fileRef}
        type="file"
        accept=".txt,.md,.pdf,.epub,.docx,text/plain,application/pdf,application/epub+zip,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        className="hidden"
        onChange={onFile}
      />
      {loading && (
        <span
          className="ml-1 text-xs text-text-dim tabular-nums"
          role="status"
          aria-live="polite"
          aria-busy="true"
        >
          {progress && progress.total > 0
            ? `Extracting page ${progress.current} of ${progress.total}…`
            : "Extracting…"}
        </span>
      )}
      {error && (
        <span className="text-xs text-red-400 ml-1" role="alert">
          {error}
        </span>
      )}
      {urlOpen && <UrlImportDialog onClose={() => setUrlOpen(false)} />}
      {pasteOpen && <PasteDialog onClose={() => setPasteOpen(false)} />}
    </div>
  );
}

function stripExt(name: string): string {
  const dot = name.lastIndexOf(".");
  return dot > 0 ? name.slice(0, dot) : name;
}
