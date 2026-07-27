"use client";

import Link from "next/link";
import { bodyFont, headingFont } from "@/lib/typography";

export default function PasswordResetShell({
  eyebrow,
  title,
  description,
  sideTitle,
  sideDescription,
  sideBullets = [],
  children,
  footerText,
  footerHref,
  footerLabel,
}) {
  return (
    <div className="relative min-h-[calc(100vh-84px)] overflow-hidden bg-[radial-gradient(circle_at_10%_10%,#143b5d_0%,#081526_45%,#02060f_100%)] text-slate-100">
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px)] bg-size-[72px_72px] opacity-25" />
      <div className="grid min-h-[calc(100vh-84px)] lg:grid-cols-2">
        <section className="relative bg-[linear-gradient(115deg,rgba(22,66,122,0.18),rgba(8,19,38,0.88)_38%,rgba(2,8,18,0.98))] px-6 py-8 sm:px-8 sm:py-10 lg:px-12 lg:py-12">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_15%,rgba(56,189,248,0.2),transparent_42%),radial-gradient(circle_at_70%_35%,rgba(37,99,235,0.18),transparent_48%)]" />

          <div className="relative z-10 flex h-full flex-col justify-between gap-10">
            <div className="mt-6 max-w-lg">
              <p className={`${bodyFont.className} text-xs uppercase tracking-[0.18em] text-indigo-300`}>{eyebrow}</p>
              <h1 className={`${headingFont.className} mt-3 text-3xl font-bold leading-tight text-slate-100 sm:text-4xl lg:text-[2.65rem]`}>{title}</h1>
              <p className={`${bodyFont.className} mt-3 max-w-md text-sm leading-relaxed text-slate-300/80 sm:text-base`}>{description}</p>
            </div>

            <div className="space-y-2.5">
              {sideBullets.map((item) => (
                <article key={item.title} className="rounded-2xl border border-slate-700/80 bg-[#091427]/80 p-3 backdrop-blur-sm">
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className={`${headingFont.className} truncate text-base font-semibold text-slate-100`}>{item.title}</p>
                      <p className={`${bodyFont.className} mt-0.5 truncate text-xs text-slate-400`}>{item.description}</p>
                    </div>
                    <span className={`${bodyFont.className} shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${item.badgeClassName || "bg-indigo-400/15 text-indigo-200"}`}>{item.badge}</span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="flex items-center bg-[#060e20]/55 px-6 py-8 sm:px-8 sm:py-10 lg:px-12 lg:py-12">
          <div className="w-full">
            <div className="max-w-xl rounded-[28px] border border-slate-700/70 bg-[rgba(6,12,26,0.88)] p-6 shadow-[0_30px_90px_-55px_rgba(15,23,42,1)] backdrop-blur-xl sm:p-8">
              <div>
                <p className={`${bodyFont.className} text-xs uppercase tracking-[0.2em] text-indigo-300`}>{sideTitle}</p>
                <h2 className={`${headingFont.className} mt-2 text-3xl font-bold leading-tight text-white sm:text-[2rem]`}>{sideDescription}</h2>
              </div>

              <div className="mt-6">{children}</div>

              {footerHref ? (
                <p className={`${bodyFont.className} mt-6 text-center text-sm text-slate-400`}>
                  {footerText} {" "}
                  <Link href={footerHref} className="font-semibold text-indigo-300 transition hover:text-indigo-200">
                    {footerLabel}
                  </Link>
                </p>
              ) : null}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}