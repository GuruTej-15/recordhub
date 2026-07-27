import { Sora, Manrope } from "next/font/google";

export const headingFont = Sora({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  display: "swap",
  fallback: ["Segoe UI", "Arial", "sans-serif"],
});

export const bodyFont = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  fallback: ["Segoe UI", "Arial", "sans-serif"],
});
