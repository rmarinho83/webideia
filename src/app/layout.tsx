import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Moloni Stock Manager",
  description: "Gestão de stock e números de série integrado com Moloni",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt">
      <body className="antialiased bg-gray-50 text-gray-900">{children}</body>
    </html>
  );
}
