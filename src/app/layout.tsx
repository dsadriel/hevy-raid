import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Press_Start_2P } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
});

const pressStart = Press_Start_2P({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-press-start",
});

export const metadata: Metadata = {
  title: "Hevy Raid — Turn your workouts into weekly boss raids",
  description:
    "Connect your Hevy account, fight weekly 16-bit dungeon bosses solo or with up to 10 friends, and land critical hits on every PR.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${plusJakarta.variable} ${pressStart.variable}`}>
      <body className="antialiased selection:bg-[#e5a93c] selection:text-[#110f14]">
        {children}
      </body>
    </html>
  );
}
