import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

import { AccessibilityProvider } from "@/features/accessibility/AccessibilityProvider";
import { SiteNav, SkipLink } from "@/components/SiteNav";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SightRead",
  description:
    "An Accessible Information Reading Platform Powered by Image Processing, OCR, and Text-to-Speech.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      data-theme="system"
      data-contrast="standard"
      data-font-size="normal"
      data-font-family="sans"
      data-line-spacing="normal"
      data-letter-spacing="normal"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <AccessibilityProvider>
          <SkipLink />
          <SiteNav />
          <div id="konten" tabIndex={-1} className="flex flex-1 flex-col outline-none">
            {children}
          </div>
        </AccessibilityProvider>
      </body>
    </html>
  );
}
