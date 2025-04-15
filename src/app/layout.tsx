import { Toaster } from "@/components/ui/toaster";
import { ElementStoreProvider } from "@/providers/selected-element-store-provider";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Providers from "./providers";

export const metadata: Metadata = {
  title: "Challenger OSS",
  description: "Challenger OSS - network monitoring tool",
};

const inter = Inter({
  weight: ["400", "500", "600", "700", "800", "900"],
  display: "swap",
  subsets: ["latin"],
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html className={`h-full ${inter.className}`} lang="en">
      <body className="h-full flex flex-col">
        <Providers>
          <ElementStoreProvider>
            <main className="flex flex-1">{children}</main>
            <Toaster />
          </ElementStoreProvider>
        </Providers>
      </body>
    </html>
  );
}
