import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FIN - FCSIT Indoor Navigator",
  description: "Find rooms and navigate across FCSIT blocks and floors.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
