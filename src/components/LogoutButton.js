"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toastSuccess, toastError } from "@/lib/toast-config";

const TAB_SESSION_KEY = "recordhub:tab-session";

export default function LogoutButton({ variant = "default" }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const buttonClassName =
    variant === "navbar"
      ? "rounded-full border border-rose-400/35 bg-rose-500/12 px-4 py-2 text-sm font-semibold text-rose-100 transition hover:border-rose-300/65 hover:bg-rose-500/20 disabled:cursor-not-allowed disabled:opacity-60"
      : "rounded-lg border border-rose-600/40 bg-rose-500/10 px-3 py-2 text-sm font-medium text-rose-200 transition hover:border-rose-400/60 hover:bg-rose-500/20 disabled:cursor-not-allowed disabled:opacity-60";

  const handleLogout = () => {
    startTransition(async () => {
      try {
        const res = await fetch("/api/auth/logout", {
          method: "POST",
          credentials: "include",
          cache: "no-store",
        });

        const data = await res.json();

        if (!res.ok || !data.success) {
          throw new Error(data.message || "Logout failed.");
        }

        sessionStorage.removeItem(TAB_SESSION_KEY);

        toastSuccess("Logged out successfully");
        router.replace("/auth/login");
        router.refresh();
      } catch {
        toastError("Unable to log out right now");
      }
    });
  };

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={isPending}
      className={buttonClassName}
    >
      {isPending ? "Signing out..." : "Logout"}
    </button>
  );
}
