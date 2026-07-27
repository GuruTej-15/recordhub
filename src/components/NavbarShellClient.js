"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

export default function NavbarShellClient({ children }) {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(pathname !== "/");

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(pathname !== "/" || window.scrollY > 14);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [pathname]);

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        isScrolled
          ? "border-b border-white/6 bg-[#040712]/96 shadow-[0_16px_32px_-28px_rgba(0,0,0,0.98)] backdrop-blur-2xl"
          : "border-b border-white/5 bg-[#040712]/88 backdrop-blur-xl"
      }`}
    >
      {children}
    </header>
  );
}