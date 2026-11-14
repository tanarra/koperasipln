import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import "./globals.css";
const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
export const metadata: Metadata = { title: { default: "Dashboard | PLN Koperasi", template: "%s | PLN Koperasi" }, description: "Workspace pengadaan barang dan jasa PLN – Koperasi" };
export default function RootLayout({ children }: {
    children: React.ReactNode;
}) { return <html lang="id" suppressHydrationWarning className={`${geistSans.variable} ${geistMono.variable} antialiased`}><body>{children}</body></html>; }
