/// <reference lib="webworker" />
import type { PDFDocumentProxy } from "pdfjs-dist";
import { BookBuilder, type BuiltBook } from "./buildBook";

interface TextItem {
  str: string;
  hasEOL?: boolean;
}

export interface PdfMeta {
  totalPages: number;
}

export interface PdfResult extends BuiltBook {
  totalChars: number;
}

export type PdfWorkerIn = { type: "extract"; file: File };
export type PdfWorkerOut =
  | { type: "meta"; meta: PdfMeta }
  | { type: "progress"; current: number; total: number }
  | { type: "partial"; result: PdfResult }
  | { type: "result"; result: PdfResult }
  | { type: "error"; message: string };

const FIRST_CHAPTER_PAGES = 20;

function post(msg: PdfWorkerOut) {
  (self as DedicatedWorkerGlobalScope).postMessage(msg);
}

async function extract(file: File): Promise<void> {
  const pdfjs = await import("pdfjs-dist");
  if (!pdfjs.GlobalWorkerOptions.workerSrc) {
    pdfjs.GlobalWorkerOptions.workerSrc = new URL(
      "pdfjs-dist/build/pdf.worker.mjs",
      import.meta.url,
    ).toString();
  }

  const buffer = await file.arrayBuffer();
  const data = new Uint8Array(buffer);
  const loadingTask = pdfjs.getDocument({
    data,
    useSystemFonts: true,
    verbosity: 0,
  });
  const doc: PDFDocumentProxy = await loadingTask.promise;
  const total = doc.numPages;

  post({ type: "meta", meta: { totalPages: total } });

  const builder = new BookBuilder();

  try {
    for (let i = 1; i <= total; i++) {
      const page = await doc.getPage(i);
      const parts: string[] = [];
      try {
        const content = await page.getTextContent();
        let line = "";
        for (const raw of content.items) {
          const item = raw as TextItem;
          if (typeof item.str !== "string") continue;
          line += item.str;
          if (item.hasEOL) {
            parts.push(line.trim());
            line = "";
          } else {
            line += " ";
          }
        }
        if (line.trim()) parts.push(line.trim());
      } finally {
        page.cleanup();
      }
      const text = parts
        .join("\n")
        .replace(/[ \t]+\n/g, "\n")
        .replace(/\n{3,}/g, "\n\n")
        .trim();
      builder.addPage(text, `Page ${i}`);
      post({ type: "progress", current: i, total });

      if (i === FIRST_CHAPTER_PAGES && total > FIRST_CHAPTER_PAGES) {
        post({
          type: "partial",
          result: { ...builder.build(), totalChars: builder.totalChars() },
        });
      }
    }
  } finally {
    await doc.destroy();
  }

  post({
    type: "result",
    result: { ...builder.build(), totalChars: builder.totalChars() },
  });
}

self.addEventListener("message", async (e: MessageEvent<PdfWorkerIn>) => {
  if (e.data?.type !== "extract") return;
  try {
    await extract(e.data.file);
  } catch (err) {
    post({
      type: "error",
      message: err instanceof Error ? err.message : "Failed to read PDF",
    });
  }
});
