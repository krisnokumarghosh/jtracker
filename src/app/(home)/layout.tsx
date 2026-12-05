import Navbar from "@/components/home/Navbar";
import Footer from "@/components/home/Footer";
import SmoothScroll from "@/components/home/SmoothScroll";
import React, { ReactNode } from "react";

type PublicLayoutProps = {
  children: ReactNode;
};

const PublicLayout = ({ children }: PublicLayoutProps) => {
  return (
    <div className="flex min-h-screen flex-col justify-between">
      <SmoothScroll />
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
};

export default PublicLayout;
