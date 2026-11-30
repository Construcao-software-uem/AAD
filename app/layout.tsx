import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Geist_Mono } from "next/font/google";
import MonitorSessao from "@/components/MonitorSessao";
import "./globals.css";
import { Suspense } from "react";

const jakartaSans = Plus_Jakarta_Sans({
  variable: "--font-jakarta-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AAD - Agenda Acadêmica Digital",
  description: "Plataforma de divulgação e gerenciamento de eventos acadêmicos"
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${jakartaSans.variable} ${geistMono.variable} min-h-full antialiased`}
    >
      <body className="min-h-screen flex flex-col">
        <Suspense fallback={null}>
          <MonitorSessao />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
