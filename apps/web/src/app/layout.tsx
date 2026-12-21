import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  // Czech names need the extended set.
  subsets: ["latin", "latin-ext"],
});

export const metadata: Metadata = {
  title: "catch-it",
  description: "Find trams, buses, and metro in Prague",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={geistSans.variable}>
      {/* Browser extensions add their own attributes to <body> before React loads. */}
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
