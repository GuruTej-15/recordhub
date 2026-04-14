"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { bodyFont } from "@/lib/typography";

const authNavItems = [
  { href: "/", label: "Home" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/achievements", label: "Achievements" },
  { href: "/analytics", label: "Analytics" },
];

const guestNavItems = [
  { href: "/", label: "Home" },
  { href: "/#features", label: "Features" },
  { href: "/#how-it-works", label: "How it works" },
];

function isActive(pathname, href) {
  if (href.startsWith("/#")) {
    return false;
  }

  if (href === "/") {
    return pathname === "/";
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function NavLinksClient({ isAuthenticated = false, mode = "both" }) {
  const pathname = usePathname();
  const visibleItems = isAuthenticated ? authNavItems : guestNavItems;
  const showDesktop = mode === "desktop" || mode === "both";
  const showMobile = mode === "mobile" || mode === "both";

  return (
    <>
      {showDesktop ? (
      <div className="hidden items-center gap-2 md:flex">
        {visibleItems.map((item) => {
          const active = isActive(pathname, item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`${bodyFont.className} hover-lift rounded-2xl px-5 py-2 text-[1.02rem] font-semibold transition ${
                active
                  ? "border border-indigo-400/32 bg-indigo-500/20 text-slate-100"
                  : "text-slate-400 hover:bg-white/6 hover:text-slate-100"
              }`}
              aria-current={active ? "page" : undefined}
            >
              {item.label}
            </Link>
          );
        })}
      </div>
      ) : null}

      {showMobile ? (
      <div className="flex items-center gap-2 overflow-x-auto pb-1 md:hidden">
        {visibleItems.map((item) => {
          const active = isActive(pathname, item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`${bodyFont.className} rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                active
                  ? "border-indigo-400/45 bg-indigo-500/20 text-slate-100"
                  : "border-slate-700/90 bg-[#0a1324]/80 text-slate-300"
              }`}
              aria-current={active ? "page" : undefined}
            >
              {item.label}
            </Link>
          );
        })}
      </div>
      ) : null}
    </>
  );
}