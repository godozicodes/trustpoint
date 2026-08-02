import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { ActivityToast } from "@/components/ActivityToast";
import { SupportWidget } from "@/components/SupportWidget";
import { GodoziCredit } from "@/components/GodoziCredit";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Trustpoint — Markets and account funding",
  description:
    "A focused account dashboard for live market research, deposits, withdrawals, and verified activity.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <ThemeProvider>
          {children}
          <GodoziCredit />
          <ActivityToast />
          <SupportWidget />
        </ThemeProvider>
      </body>
    </html>
  );
}
