export interface Token {
  text: string;
  orpIndex: number;
  isLongWord: boolean;
  endsSentence: boolean;
  charIndex: number;
}

export type Layout = "horizontal" | "vertical";
export type WordSize = "small" | "normal" | "large" | "xlarge";
export type ThemeName = "midnight" | "candle" | "daylight" | "cosmos";
export type ThemeColor = "cyan" | "amber" | "green" | "white" | "red" | "blue";
export type AnchorColor = ThemeColor;
export type AccentColor = ThemeColor;
export type WordsShown = 1 | 2 | 3 | 4 | 5;

export interface Settings {
  wpm: number;
  wordsShown: WordsShown;
  layout: Layout;
  wordSize: WordSize;
  readingAnchor: boolean;
  highlightAnchorLetter: boolean;
  anchorColor: AnchorColor;
  accentColor: AccentColor;
  focusGuides: boolean;
  pauseAtPunctuation: boolean;
  slowOnLongWords: boolean;
  theme: ThemeName;
}

export interface ExtractResult {
  title: string;
  author?: string;
  text: string;
  wordCount: number;
  domain?: string;
}
