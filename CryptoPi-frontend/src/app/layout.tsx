import type { Metadata, Viewport } from "next";
import "./globals.css";
import Header from "@/components/Header";
import { MeshProviderClient } from "@/components/MeshProviderClient";
import { Web3Provider } from "@/components/Web3Provider";

export const metadata: Metadata = {
  title: "CryptoPI - Transfer Crypto Seamlessly",
  description: "Transfer crypto seamlessly. Pay any UPI QR with ADA, DJED, or native Cardano assets.",
  keywords: ["Cardano", "UPI", "Crypto Payments", "ADA", "DJED", "Web3", "DeFi", "CryptoPI"],
  authors: [{ name: "CryptoPI" }],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#03210D",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        <Web3Provider>
          <MeshProviderClient>
            <div className="mobile-container">
              {/* Ambient background effect */}
              <div className="ambient-bg" />
              
              {/* Header with wallet connect */}
              <Header />
              
              {/* Main content */}
              <main className="relative z-10">
                {children}
              </main>
            </div>
          </MeshProviderClient>
        </Web3Provider>
      </body>
    </html>
  );
}
