import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Sidebar } from "@/components/layout/Sidebar";
import { Navbar } from "@/components/layout/Navbar";
import { AIChatAssistant } from "@/components/shared/AIChatAssistant";

const inter = Inter({ subsets: ["latin", "greek"] });

export const metadata: Metadata = {
  title: "Diataxi App",
  description: "CRM for Civil Engineers",
  manifest: "/manifest.json",
};

export const viewport = {
  themeColor: "#111827",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="el">
      <body className={`${inter.className} bg-[#F8FAFC] text-gray-900 antialiased relative`}>
        {/* Subtle background pattern */}
        <div className="absolute inset-0 pointer-events-none opacity-[0.03] bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:16px_16px]"></div>
        
        <div className="flex min-h-screen relative z-10">
          <Sidebar />
          <div className="flex-1 ml-64 flex flex-col relative">
            {/* Top decorative gradient banner */}
            <div className="absolute top-0 left-0 right-0 h-48 bg-gradient-to-r from-blue-100 via-indigo-50 to-purple-100 opacity-70 pointer-events-none z-0 border-b border-white/50"></div>
            
            {/* Navbar needs to be transparent to show gradient */}
            <div className="relative z-20">
              <Navbar />
            </div>
            
            <main className="flex-1 p-8 relative z-10">
              {children}
            </main>
          </div>
        </div>
        
        {/* AI Chat Assistant */}
        <AIChatAssistant />
      </body>
    </html>
  );
}
