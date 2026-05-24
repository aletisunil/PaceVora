import { tokenize } from "@/lib/rsvp/tokenize";
import type { Token } from "@/types";

export interface PageInfo {
  startIndex: number;
  endIndex: number;
  label: string;
}

export interface BuiltBook {
  text: string;
  tokens: Token[];
  pages: PageInfo[];
}

export class BookBuilder {
  private readonly tokens: Token[] = [];
  private readonly pages: PageInfo[] = [];
  private readonly textParts: string[] = [];
  private textLen = 0;

  addPage(pageText: string, label: string): void {
    const trimmed = pageText.trim();
    if (!trimmed) {
      const at = this.tokens.length;
      this.pages.push({ startIndex: at, endIndex: at, label });
      return;
    }
    const separator = this.textLen > 0 ? "\n\n" : "";
    const offset = this.textLen + separator.length;
    const startIndex = this.tokens.length;
    const pageTokens = tokenize(trimmed);
    for (const t of pageTokens) {
      this.tokens.push({ ...t, charIndex: t.charIndex + offset });
    }
    this.pages.push({ startIndex, endIndex: this.tokens.length, label });
    if (separator) this.textParts.push(separator);
    this.textParts.push(trimmed);
    this.textLen += separator.length + trimmed.length;
  }

  totalChars(): number {
    return this.textLen;
  }

  build(): BuiltBook {
    return {
      text: this.textParts.join(""),
      tokens: this.tokens,
      pages: this.pages,
    };
  }
}
