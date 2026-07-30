import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SyncBharat - India-First Playlist Transfer (Spotify to YouTube Music & Prime Music)",
  description:
    "Seamlessly transfer and synchronize Bollywood, Punjabi, and South Indian playlists from Spotify to YouTube Music or Amazon Prime Music. Powered by Indian Music AI matching and Razorpay UPI micro-transactions.",
  keywords: [
    "Playlist Transfer India",
    "Spotify to YouTube Music",
    "Spotify to Prime Music",
    "Bollywood Playlist Converter",
    "Razorpay UPI Playlist Sync",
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
      className={`${geistSans.variable} ${geistMono.variable} dark h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-zinc-950 text-zinc-100">
        {children}
      </body>
    </html>
  );
}
