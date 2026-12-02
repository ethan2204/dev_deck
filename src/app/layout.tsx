import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Dev_Deck — CV & Portfolio Builder",
  description: "Build your software engineering CV and public portfolio from one source of truth.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
