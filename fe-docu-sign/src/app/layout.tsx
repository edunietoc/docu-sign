import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import MetaMaskContextProvider from "@/context/MetaMaskContext";
import "@radix-ui/themes/styles.css";
import { Theme } from "@radix-ui/themes";
import ContractEventListener from "@/components/ContractEventListener";
import { ToastProvider } from "@/context/ToastContext"; // Import ToastProvider

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ETH Document Registry",
  description: "Sign and verify documents on Ethereum",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable}`}>
        <Theme accentColor="ruby" grayColor="sage" scaling="95%" appearance="dark">
          <ToastProvider>
            <MetaMaskContextProvider>
              {/* Global Event Listener */}
              <ContractEventListener />
              {children}
            </MetaMaskContextProvider>
          </ToastProvider>
        </Theme>
      </body>
    </html>
  );
}
