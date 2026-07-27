import Link from "next/link";
import Image from "next/image";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import LogoutButton from "@/components/LogoutButton";
import NavLinksClient from "@/components/NavLinksClient";
import NavbarShellClient from "@/components/NavbarShellClient";
import { bodyFont, headingFont } from "@/lib/typography";

function getInitials(name, email) {
  const safeName = String(name || "").trim();

  if (safeName) {
    const parts = safeName.split(" ").filter(Boolean);
    return parts
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join("");
  }

  return String(email || "U").slice(0, 2).toUpperCase();
}

async function getNavigationData() {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) return null;

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const userId = decoded?.userId ? String(decoded.userId) : "";
    const tokenName = String(decoded?.name || "").trim();
    const tokenEmail = String(decoded?.email || "").trim();
    const tokenAvatar = String(decoded?.avatar || "").trim();

    if (!userId) return null;

    return {
      id: userId,
      name: tokenName || "User",
      email: tokenEmail,
      avatar: tokenAvatar,
    };
  } catch {
    return null;
  }
}

export default async function Navbar() {
  const navUser = await getNavigationData();
  const isAuthenticated = Boolean(navUser);

  return (
    <NavbarShellClient>
      <nav className="mx-auto flex w-full max-w-7xl flex-col gap-2 px-4 py-2 sm:px-6 lg:px-12">
        <div className="grid grid-cols-[auto_1fr] items-center gap-4 md:grid-cols-[1fr_auto_1fr] md:gap-8">
          <Link href="/" prefetch={false} className="group inline-flex items-center gap-3 md:justify-self-start">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-[14px] bg-linear-to-br from-cyan-500 to-emerald-500 text-[0.8rem] font-extrabold text-white shadow-[0_8px_18px_-12px_rgba(16,185,129,0.9)] transition group-hover:scale-105">
              RH
            </span>
            <div className="leading-tight">
              <p className={`${headingFont.className} text-[1.05rem] font-bold tracking-tight text-slate-50 sm:text-[1.1rem]`}>RecordHub</p>
              <p className={`${bodyFont.className} -mt-0.5 text-[0.68rem] text-slate-400/80`}>Competition Portfolio</p>
            </div>
          </Link>

          <div className="hidden justify-center md:flex">
            <NavLinksClient isAuthenticated={isAuthenticated} mode="desktop" />
          </div>

          {navUser ? (
            <div className="hidden items-center justify-end gap-2 md:flex">
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-200">
                <span className="relative inline-flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-300/80" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-300" />
                </span>
                Session Active
              </span>

              <Link
                href={`/profile/${navUser.id}`}
                className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/5 px-2 py-1.5 transition hover:border-cyan-400/40 hover:bg-cyan-500/8"
                aria-label="Open profile"
              >
                {navUser.avatar ? (
                  <Image
                    src={navUser.avatar}
                    alt={navUser.name || "Profile avatar"}
                    width={30}
                    height={30}
                    sizes="30px"
                    className="h-8 w-8 rounded-full border border-cyan-400/35 object-cover"
                  />
                ) : (
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-cyan-500/18 text-[0.7rem] font-bold text-cyan-100">
                    {getInitials(navUser.name, navUser.email)}
                  </span>
                )}
                <span className={`${bodyFont.className} pr-1 text-xs font-semibold text-slate-100`}>{navUser.name}</span>
              </Link>

              <LogoutButton variant="navbar" />
            </div>
          ) : (
            <div className="hidden items-center justify-end gap-4 md:flex">
              <Link href="/auth/login" className={`${bodyFont.className} text-[0.95rem] font-medium text-slate-500 transition hover:text-slate-200`}>
                Log in
              </Link>
              <Link
                href="/auth/signup"
                className={`${bodyFont.className} button-pop inline-flex items-center gap-2 rounded-full bg-linear-to-r from-indigo-500 to-violet-500 px-6 py-2.5 text-[0.95rem] font-extrabold text-white shadow-[0_12px_26px_-16px_rgba(99,102,241,1)] transition hover:brightness-110`}
              >
                Get started
                <span aria-hidden="true">-&gt;</span>
              </Link>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 md:hidden">
          <NavLinksClient isAuthenticated={isAuthenticated} mode="mobile" />

          {navUser ? (
            <div className="flex items-center gap-2">
              <span className="inline-flex h-2 w-2 animate-pulse rounded-full bg-emerald-300" />
              <Link href={`/profile/${navUser.id}`} className="rounded-full border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-100">
                Profile
              </Link>
            </div>
          ) : (
            <Link href="/auth/signup" className="rounded-full bg-linear-to-r from-indigo-500 to-violet-500 px-4 py-1.5 text-xs font-bold text-white">
              Get started
            </Link>
          )}
        </div>
      </nav>
    </NavbarShellClient>
  );
}
