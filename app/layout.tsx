import type { Metadata, Viewport } from "next";
import { Inter, Lora } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import { ThemeApplier } from "@/components/ThemeApplier";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

const lora = Lora({
  variable: "--font-serif",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "PaceVora — RSVP speed reader",
  description:
    "RSVP speed reader. Paste text, import a URL, or upload a file and read at your pace.",
  applicationName: "PaceVora",
  openGraph: {
    title: "PaceVora — RSVP speed reader",
    description:
      "RSVP speed reader. Paste text, import a URL, or upload a file and read at your pace.",
    type: "website",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#050507" },
    { media: "(prefers-color-scheme: light)", color: "#f7f7f9" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-theme="midnight"
      data-anchor="cyan"
      className={`${inter.variable} ${lora.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <ThemeApplier />
        {children}
        <Analytics />
      </body>
    </html>
  );
}
