import type { Token } from "@/types";
import { getOrpIndex } from "./orp";

const SENTENCE_ENDERS = new Set([".", "!", "?", "…"]);
const TRAILING_PUNCT = new Set(['"', "'", ")", "]", "}", "”", "’", "»"]);

function endsSentence(text: string): boolean {
  for (let i = text.length - 1; i >= 0; i--) {
    const ch = text[i];
    if (TRAILING_PUNCT.has(ch)) continue;
    return SENTENCE_ENDERS.has(ch);
  }
  return false;
}

export function tokenize(input: string): Token[] {
  if (!input) return [];
  const tokens: Token[] = [];
  const re = /\S+/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(input)) !== null) {
    const text = m[0];
    const cleanedLen = text.replace(/[^\p{L}\p{N}]/gu, "").length;
    tokens.push({
      text,
      orpIndex: getOrpIndex(text),
      isLongWord: cleanedLen > 8,
      endsSentence: endsSentence(text),
      charIndex: m.index,
    });
  }
  return tokens;
}
