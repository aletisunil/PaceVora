"use client";

import type {
  DocxMeta,
  DocxResult,
  DocxWorkerIn,
  DocxWorkerOut,
} from "./docx.worker";

export type { DocxResult };

export interface DocxStreamHandlers {
  onMeta?: (meta: DocxMeta) => void;
  onProgress?: (current: number, total: number) => void;
  onPartial?: (result: DocxResult) => void;
}

export interface DocxExtractionHandle {
  done: Promise<DocxResult>;
  cancel: () => void;
}

export function extractDocxInBrowser(
  file: File,
  handlers: DocxStreamHandlers = {},
): DocxExtractionHandle {
  const worker = new Worker(new URL("./docx.worker.ts", import.meta.url), {
    type: "module",
  });

  const done = new Promise<DocxResult>((resolve, reject) => {
    worker.onmessage = (e: MessageEvent<DocxWorkerOut>) => {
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
      reject(new Error(e.message || "DOCX worker error"));
    };
  });

  const msg: DocxWorkerIn = { type: "extract", file };
  worker.postMessage(msg);

  return {
    done,
    cancel: () => worker.terminate(),
  };
}
