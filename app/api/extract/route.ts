import { NextRequest, NextResponse } from "next/server";
import { Defuddle } from "defuddle/node";
import { htmlToText } from "@/lib/extract/htmlToText";

export const runtime = "nodejs";
export const maxDuration = 20;

const PRIVATE_HOST_RE =
  /^(localhost|0\.0\.0\.0|127(?:\.\d+){3}|10(?:\.\d+){3}|192\.168(?:\.\d+){2}|169\.254(?:\.\d+){2}|172\.(1[6-9]|2\d|3[0-1])(?:\.\d+){2}|::1|fc00::|fe80::)/i;

function isPrivateHost(hostname: string): boolean {
  return PRIVATE_HOST_RE.test(hostname);
}

export async function POST(req: NextRequest) {
  let parsed: URL;
  try {
    const body = (await req.json()) as { url?: string };
    if (!body?.url) {
      return NextResponse.json({ error: "Missing URL" }, { status: 400 });
    }
    try {
      parsed = new URL(body.url);
    } catch {
      return NextResponse.json({ error: "Invalid URL" }, { status: 400 });
    }
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  if (!["http:", "https:"].includes(parsed.protocol)) {
    return NextResponse.json(
      { error: "Only http/https URLs are allowed" },
      { status: 400 },
    );
  }
  if (isPrivateHost(parsed.hostname)) {
    return NextResponse.json(
      { error: "That URL points to a private network address." },
      { status: 400 },
    );
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);

  try {
    const res = await fetch(parsed.toString(), {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (compatible; PaceReadBot/1.0; +https://paceread.app)",
        Accept: "text/html,application/xhtml+xml",
      },
      signal: controller.signal,
      redirect: "follow",
    });
    clearTimeout(timeout);

    if (!res.ok) {
      return NextResponse.json(
        { error: `Could not fetch page (HTTP ${res.status}).` },
        { status: 502 },
      );
    }
    const ctype = res.headers.get("content-type") || "";
    if (!/html|xml/i.test(ctype)) {
      return NextResponse.json(
        { error: "That URL doesn't return an HTML page." },
        { status: 415 },
      );
    }
    const html = await res.text();

    const result = await Defuddle(html, parsed.toString(), {
      markdown: false,
    });
    const text = htmlToText(result.content);

    if (!text || text.trim().split(/\s+/).length < 20) {
      return NextResponse.json(
        { error: "No readable article content found on this page." },
        { status: 422 },
      );
    }

    return NextResponse.json({
      title: result.title || parsed.hostname,
      author: result.author || undefined,
      text,
      wordCount: result.wordCount || text.trim().split(/\s+/).length,
      domain: result.domain || parsed.hostname,
    });
  } catch (err) {
    clearTimeout(timeout);
    const aborted =
      err instanceof Error &&
      (err.name === "AbortError" || /aborted/i.test(err.message));
    return NextResponse.json(
      {
        error: aborted
          ? "The page took too long to load."
          : "Failed to extract article.",
      },
      { status: aborted ? 504 : 500 },
    );
  }
}
