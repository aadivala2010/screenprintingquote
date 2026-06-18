import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Custom Apparel Quote Demo",
  description:
    "A natural-language AI quote demo for screen printing and custom apparel businesses."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
