import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { Toast } from "@heroui/react";

const plusJakaria = Plus_Jakarta_Sans({
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "JTracker",
  description: "Track Your Next",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${plusJakaria.className}  h-full antialiased`}>
      <body
        className="min-h-full flex flex-col bg-[#141414]"
        suppressHydrationWarning
      >
        <Toast.Provider />
        {children}
      </body>
    </html>
  );
}
