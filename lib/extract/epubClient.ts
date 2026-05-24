import type {
  EpubMeta,
  EpubResult,
  EpubWorkerIn,
  EpubWorkerOut,
} from "./epub.worker";

export type { EpubResult };

export interface EpubStreamHandlers {
  onMeta?: (meta: EpubMeta) => void;
  onProgress?: (current: number, total: number) => void;
  onPartial?: (result: EpubResult) => void;
}

export interface EpubExtractionHandle {
  done: Promise<EpubResult>;
  cancel: () => void;
}

export function extractEpubInBrowser(
  file: File,
  handlers: EpubStreamHandlers = {},
): EpubExtractionHandle {
  const worker = new Worker(new URL("./epub.worker.ts", import.meta.url), {
    type: "module",
  });

  const done = new Promise<EpubResult>((resolve, reject) => {
    worker.onmessage = (e: MessageEvent<EpubWorkerOut>) => {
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
      reject(new Error(e.message || "EPUB worker error"));
    };
  });

  const msg: EpubWorkerIn = { type: "extract", file };
  worker.postMessage(msg);

  return {
    done,
    cancel: () => worker.terminate(),
  };
}
