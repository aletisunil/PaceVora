/// <reference lib="webworker" />
import JSZip from "jszip";
import { parseHTML } from "linkedom";
import { BookBuilder, type BuiltBook } from "./buildBook";
import { htmlToText } from "./htmlToText";

export interface EpubMeta {
  title?: string;
  author?: string;
  totalPages: number;
}

export interface EpubResult extends BuiltBook {
  title?: string;
  author?: string;
  totalChars: number;
}

export type EpubWorkerIn = { type: "extract"; file: File };
export type EpubWorkerOut =
  | { type: "meta"; meta: EpubMeta }
  | { type: "progress"; current: number; total: number }
  | { type: "partial"; result: EpubResult }
  | { type: "result"; result: EpubResult }
  | { type: "error"; message: string };

function normalizePath(path: string): string {
  const parts: string[] = [];
  for (const segment of path.split("/")) {
    if (segment === "" || segment === ".") continue;
    if (segment === "..") parts.pop();
    else parts.push(segment);
  }
  return parts.join("/");
}

function post(msg: EpubWorkerOut) {
  (self as DedicatedWorkerGlobalScope).postMessage(msg);
}

async function extract(file: File): Promise<void> {
  const buffer = await file.arrayBuffer();
  const zip = await JSZip.loadAsync(buffer);

  const containerFile = zip.file("META-INF/container.xml");
  if (!containerFile) throw new Error("Not a valid EPUB (missing container.xml)");
  const containerXml = await containerFile.async("string");
  const opfPathMatch = containerXml.match(/full-path="([^"]+)"/);
  if (!opfPathMatch) throw new Error("Could not locate OPF in EPUB");
  const opfPath = opfPathMatch[1];

  const opfFile = zip.file(opfPath);
  if (!opfFile) throw new Error("OPF file not found in EPUB");
  const opfXml = await opfFile.async("string");

  const { document: opfDoc } = parseHTML(opfXml);

  const title = opfDoc.querySelector("title")?.textContent?.trim() || undefined;
  const author = opfDoc.querySelector("creator")?.textContent?.trim() || undefined;

  const manifest = new Map<string, string>();
  opfDoc.querySelectorAll("item").forEach((el) => {
    const id = el.getAttribute("id");
    const href = el.getAttribute("href");
    if (id && href) manifest.set(id, href);
  });

  const opfDir = opfPath.includes("/")
    ? opfPath.slice(0, opfPath.lastIndexOf("/") + 1)
    : "";

  const spineIds: string[] = [];
  opfDoc.querySelectorAll("itemref").forEach((el) => {
    const idref = el.getAttribute("idref");
    if (idref) spineIds.push(idref);
  });

  const total = spineIds.length;
  post({ type: "meta", meta: { title, author, totalPages: total } });

  const builder = new BookBuilder();

  for (let i = 0; i < total; i++) {
    const href = manifest.get(spineIds[i]);
    let text = "";
    if (href) {
      const fullPath = normalizePath(opfDir + href);
      const file = zip.file(fullPath);
      if (file) {
        const html = await file.async("string");
        text = htmlToText(html);
      }
    }
    builder.addPage(text, `Page ${i + 1}`);
    post({ type: "progress", current: i + 1, total });

    if (i === 0 && total > 1) {
      post({
        type: "partial",
        result: {
          ...builder.build(),
          title,
          author,
          totalChars: builder.totalChars(),
        },
      });
    }
  }

  post({
    type: "result",
    result: {
      ...builder.build(),
      title,
      author,
      totalChars: builder.totalChars(),
    },
  });
}

self.addEventListener("message", async (e: MessageEvent<EpubWorkerIn>) => {
  if (e.data?.type !== "extract") return;
  try {
    await extract(e.data.file);
  } catch (err) {
    post({
      type: "error",
      message: err instanceof Error ? err.message : "Failed to read EPUB",
    });
  }
});
