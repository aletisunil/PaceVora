"use client";

import type {
  PdfMeta,
  PdfResult,
  PdfWorkerIn,
  PdfWorkerOut,
} from "./pdf.worker";

export type { PdfResult };

export interface PdfStreamHandlers {
  onMeta?: (meta: PdfMeta) => void;
  onProgress?: (current: number, total: number) => void;
  onPartial?: (result: PdfResult) => void;
}

export interface PdfExtractionHandle {
  done: Promise<PdfResult>;
  cancel: () => void;
}

export function extractPdfInBrowser(
  file: File,
  handlers: PdfStreamHandlers = {},
): PdfExtractionHandle {
  const worker = new Worker(new URL("./pdf.worker.ts", import.meta.url), {
    type: "module",
  });

  const done = new Promise<PdfResult>((resolve, reject) => {
    worker.onmessage = (e: MessageEvent<PdfWorkerOut>) => {
      const msg = e.data;
      if (msg.type === "meta") {
        handlers.onMeta?.(msg.meta);
      } else if (msg.type === "progress") {
        handlers.onProgress?.(msg.current, msg.total);
      } else if (msg.type === "partial") {
        handlers.onPartial?.(msg.result);
      } else if (msg.type === "result") {
        worker.terminate();
        resolve(msg.result);
      } else {
        worker.terminate();
        reject(new Error(msg.message));
      }
    };
    worker.onerror = (e) => {
      worker.terminate();
      reject(new Error(e.message || "PDF worker error"));
    };
  });

  const msg: PdfWorkerIn = { type: "extract", file };
  worker.postMessage(msg);

  return {
    done,
    cancel: () => worker.terminate(),
  };
}
