import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import GlobalAudioPlayer from "@/components/GlobalAudioPlayer";
import { MusicProvider } from "@/context/MusicContext";
import type { DateInfo } from "@/components/LastUpdatedDate";

export const metadata: Metadata = {
  title: "THE AMDB — Music Album Database",
  description: "An IMDb-powered music album archive and proof-sheet index styled after The Blimp.",
  icons: {
    icon: "/favicon.ico",
  },
};

function getUtcDateInfo(date: Date): DateInfo {
  const day = String(date.getUTCDate()).padStart(2, "0");
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const year = date.getUTCFullYear();
  return {
    iso: `${year}-${month}-${day}`,
    display: `${day}/${month}/${year}`,
  };
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const lastUpdated = getUtcDateInfo(new Date());

  return (
    <html lang="en" className="h-full">
      <body className="min-h-full flex flex-col bg-[#b3b2ae] text-black antialiased selection:bg-[#ea0f32] selection:text-white">
        <MusicProvider>
          <Navbar lastUpdated={lastUpdated} />
          <main className="flex-1">{children}</main>
          <Footer lastUpdated={lastUpdated} />
          <GlobalAudioPlayer />
        </MusicProvider>
      </body>
    </html>
  );
}
