import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Usman Yousaf | Full Stack Developer",
  description:
    "Portfolio of Usman Yousaf - Full Stack Developer and AI Builder",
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