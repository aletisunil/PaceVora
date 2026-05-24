export function getOrpIndex(word: string): number {
  const cleaned = word.replace(/[^\p{L}\p{N}]/gu, "");
  const len = cleaned.length;
  let cleanedIdx: number;
  if (len <= 1) cleanedIdx = 0;
  else if (len <= 5) cleanedIdx = 1;
  else if (len <= 9) cleanedIdx = 2;
  else if (len <= 13) cleanedIdx = 3;
  else cleanedIdx = 4;

  // Map cleaned-word index → displayed-word index by walking the displayed
  // string and counting letter/number chars until we reach cleanedIdx.
  let seen = 0;
  for (let i = 0; i < word.length; i++) {
    const ch = word[i];
    if (/[\p{L}\p{N}]/u.test(ch)) {
      if (seen === cleanedIdx) return i;
      seen++;
    }
  }
  return Math.max(0, word.length - 1);
}
