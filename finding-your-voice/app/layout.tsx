import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { Inter, Fraunces } from "next/font/google";
import "./globals.css";
import { cn } from "@/utils";
import { Wordmark } from "@/components/fyv";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-inter",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["500"],
  variable: "--font-fraunces",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Kai",
  description: "Finding Your Voice — a safe space to think out loud.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-accent="lilac">
      <body
        className={cn(
          GeistSans.variable,
          GeistMono.variable,
          inter.variable,
          fraunces.variable,
          "flex flex-col min-h-screen",
        )}
      >
        <Wordmark />
        {children}
      </body>
    </html>
  );
}
