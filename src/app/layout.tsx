import type { Metadata } from "next";
import { Press_Start_2P, Silkscreen } from "next/font/google";
import "./globals.css";

const pressStart = Press_Start_2P({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-press-start",
});

const silkscreen = Silkscreen({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-silkscreen",
});

export const metadata: Metadata = {
  title: "HEVY RAID — 16-Bit Gym Boss Raids",
  description:
    "Turn your Hevy workouts into damage against weekly 16-bit boss monsters. Solo or with a party of up to 10 friends. Don't skip leg day.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${pressStart.variable} ${silkscreen.variable}`}>
      <body className="antialiased selection:bg-yellow-400 selection:text-slate-950">
        {children}
      </body>
    </html>
  );
}
