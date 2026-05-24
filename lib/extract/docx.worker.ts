/// <reference lib="webworker" />
import mammoth from "mammoth";
import { BookBuilder, type BuiltBook } from "./buildBook";
import { htmlToText } from "./htmlToText";

export interface DocxMeta {
  totalPages: number;
}

export interface DocxResult extends BuiltBook {
  title?: string;
  totalChars: number;
}

export type DocxWorkerIn = { type: "extract"; file: File };
export type DocxWorkerOut =
  | { type: "meta"; meta: DocxMeta }
  | { type: "progress"; current: number; total: number }
  | { type: "partial"; result: DocxResult }
  | { type: "result"; result: DocxResult }
  | { type: "error"; message: string };

const CHUNK_TARGET_CHARS = 4000;
const FIRST_CHUNK_INDEX = 1;

function post(msg: DocxWorkerOut) {
  (self as DedicatedWorkerGlobalScope).postMessage(msg);
}

function chunkParagraphs(paragraphs: string[]): string[] {
  const chunks: string[] = [];
  let buf: string[] = [];
  let size = 0;
  for (const p of paragraphs) {
    buf.push(p);
    size += p.length + 2;
    if (size >= CHUNK_TARGET_CHARS) {
      chunks.push(buf.join("\n\n"));
      buf = [];
      size = 0;
    }
  }
  if (buf.length) chunks.push(buf.join("\n\n"));
  return chunks;
}

async function extract(file: File): Promise<void> {
  const arrayBuffer = await file.arrayBuffer();
  const { value: html } = await mammoth.convertToHtml({ arrayBuffer });
  const text = htmlToText(html);
  const paragraphs = text.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  const chunks = chunkParagraphs(paragraphs);
  const total = Math.max(chunks.length, 1);

  post({ type: "meta", meta: { totalPages: total } });

  const builder = new BookBuilder();
  for (let i = 0; i < chunks.length; i++) {
    builder.addPage(chunks[i], `Section ${i + 1}`);
    post({ type: "progress", current: i + 1, total });

    if (i === FIRST_CHUNK_INDEX && chunks.length > FIRST_CHUNK_INDEX + 1) {
      post({
        type: "partial",
        result: { ...builder.build(), totalChars: builder.totalChars() },
      });
    }
  }

  post({
    type: "result",
    result: { ...builder.build(), totalChars: builder.totalChars() },
  });
}

self.addEventListener("message", async (e: MessageEvent<DocxWorkerIn>) => {
  if (e.data?.type !== "extract") return;
  try {
    await extract(e.data.file);
  } catch (err) {
    post({
      type: "error",
      message: err instanceof Error ? err.message : "Failed to read DOCX",
    });
  }
});
