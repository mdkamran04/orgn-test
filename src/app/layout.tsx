import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Velorah — Confidential Expense Tracker",
  description:
    "A confidential expense tracker designed for deep focus. Track spending, analyze habits, and manage your financial life inside a secure environment.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-black text-white">
        {children}
      </body>
    </html>
  );
}
