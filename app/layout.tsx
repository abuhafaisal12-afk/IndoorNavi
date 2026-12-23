import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FIN — FCSIT Indoor Navigator",
  description:
    "Find rooms, check schedules, book spaces, and navigate across FCSIT Blok A and Blok B.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html className="dark" lang="en">
      <body className="min-h-dvh bg-[#0c0a14] text-slate-100 antialiased">
        {children}
      </body>
    </html>
  );
}
