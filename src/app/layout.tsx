import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import GlobalAudioPlayer from "@/components/GlobalAudioPlayer";
import { MusicProvider } from "@/context/MusicContext";

export const metadata: Metadata = {
  title: "THE AMDB — Music Album Database",
  description: "An IMDb-powered music album archive and proof-sheet index styled after The Blimp.",
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full flex flex-col bg-[#b3b2ae] text-black antialiased selection:bg-[#ea0f32] selection:text-white">
        <MusicProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <GlobalAudioPlayer />
        </MusicProvider>
      </body>
    </html>
  );
}
