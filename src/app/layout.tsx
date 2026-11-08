import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import GlobalAudioPlayer from "@/components/GlobalAudioPlayer";
import { MusicProvider } from "@/context/MusicContext";

export const metadata: Metadata = {
  title: "The Blimp x AMDb — Independent Album & Music Proof Archive",
  description: "Non-Rigid Transmissions. Runs on Helium & Vinyl. An IMDb-style album proof sheet database powered by public music APIs.",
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
    <html lang="en" className="dark h-full">
      <body className="min-h-full flex flex-col bg-[#0c0c0c] text-[#e5e5e0] font-sans antialiased selection:bg-[#ea0f32] selection:text-white">
        <MusicProvider>
          <Navbar />
          <main className="flex-1 pb-28">{children}</main>
          <Footer />
          <GlobalAudioPlayer />
        </MusicProvider>
      </body>
    </html>
  );
}
