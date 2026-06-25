import type { Metadata } from "next";
import { Inter, Poppins } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

// Inter as primary sans font (body)
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

// Poppins for headings (bold, premium feel)
const poppins = Poppins({
  weight: ["400", "500", "600", "700", "800", "900"],
  subsets: ["latin"],
  variable: "--font-poppins",
});

export const metadata: Metadata = {
  title: "TechPrice BD | Smartest Tech Deals",
  description: "Real-time tech price aggregator in Bangladesh",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${poppins.variable}`}>
      <body
        suppressHydrationWarning
        className="min-h-screen flex flex-col justify-between bg-[#F8FAFC] text-slate-900 transition-colors duration-200 font-sans"
      >
        <Navbar />
        <main className="flex-grow">{children}</main>
        <Footer />
      </body>
    </html>
  );
}