"use client";

import { useSelectedLayoutSegments } from "next/navigation";
import { PublicNavbar } from "@/components/layout/public-navbar";
import { Footer } from "@/components/layout/footer";
import { ScrollToTop } from "@/components/shared/scroll-to-top";
import "./market.css";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  const segments = useSelectedLayoutSegments();
  const market = segments.length === 0 || (segments.length === 1 && segments[0] === "listings");

  return (
    <div className={`flex min-h-screen flex-col${market ? " market" : ""}`}>
      <PublicNavbar market={market} />
      <main className="flex flex-1 flex-col">{children}</main>
      <Footer market={market} />
      <ScrollToTop />
    </div>
  );
}
