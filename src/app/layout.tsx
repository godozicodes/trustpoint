import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { ActivityToast } from "@/components/ActivityToast";
import { SupportWidget } from "@/components/SupportWidget";
import { GodoziCredit } from "@/components/GodoziCredit";
import { PwaRegister } from "@/components/PwaRegister";
import { ExchangeApiLinkFix } from "@/components/ExchangeApiLinkFix";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Trustpoint — Trade Smarter. Invest With Confidence.",
  description: "A premium multi-market workspace for live research, account funding, exchange access, deposits, withdrawals and clear account activity.",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icon.svg", shortcut: "/icon.svg", apple: "/icon.svg" },
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "TrustPoint" },
};

export const viewport: Viewport = {
  themeColor: "#020d18",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <ThemeProvider>
          {children}
          <GodoziCredit />
          <ActivityToast />
          <SupportWidget />
          <PwaRegister />
          <ExchangeApiLinkFix />
        </ThemeProvider>
      </body>
    </html>
  );
}
