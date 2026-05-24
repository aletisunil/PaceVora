import type { Settings, Token } from "@/types";

export function getChunkDelayMs(chunk: Token[], settings: Settings): number {
  if (chunk.length === 0) return 60000 / settings.wpm;
  const base = 60000 / settings.wpm;
  let delay = 0;
  let anyEndsSentence = false;
  for (const tok of chunk) {
    let perWord = base;
    if (settings.slowOnLongWords && tok.isLongWord) perWord *= 1.5;
    delay += perWord;
    if (tok.endsSentence) anyEndsSentence = true;
  }
  if (settings.pauseAtPunctuation && anyEndsSentence) {
    delay += base * 1.0;
  }
  return delay;
}
