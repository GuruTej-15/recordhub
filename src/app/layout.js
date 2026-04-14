import "./globals.css";
import { Suspense } from "react";
import Navbar from "@/components/Navbar";
import { Toaster } from "react-hot-toast";
import { bodyFont } from "@/lib/typography";
import { SessionProvider } from "@/components/SessionProvider";

export const metadata = {
  title: "RecordHub",
  description: "Academic Competition Portfolio Platform",
};

function NavbarFallback() {
  return <div className="h-18.5 w-full" aria-hidden="true" />;
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className={`${bodyFont.className} antialiased`}>
        <SessionProvider>
          <Suspense fallback={<NavbarFallback />}>
            <Navbar />
          </Suspense>
          {children}
        </SessionProvider>

        {/* ✅ GLOBAL TOASTER - Professional Styling */}
        <Toaster
          position="top-right"
          reverseOrder={false}
          gutter={8}
          toastOptions={{
            duration: 4000,
            style: {
              background: "#0f172a",
              color: "#f1f5f9",
              border: "1px solid rgba(148, 163, 184, 0.2)",
              borderRadius: "12px",
              padding: "16px",
              fontSize: "14px",
              fontWeight: "500",
              boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.5), 0 10px 10px -5px rgba(0, 0, 0, 0.4)",
              fontFamily: "inherit",
            },
            success: {
              duration: 4000,
              style: {
                border: "1px solid rgba(34, 197, 94, 0.3)",
              },
              iconTheme: {
                primary: "#22c55e",
                secondary: "#0f172a",
              },
            },
            error: {
              duration: 4000,
              style: {
                border: "1px solid rgba(239, 68, 68, 0.3)",
              },
              iconTheme: {
                primary: "#ef4444",
                secondary: "#0f172a",
              },
            },
            loading: {
              style: {
                border: "1px solid rgba(99, 102, 241, 0.3)",
              },
              iconTheme: {
                primary: "#6366f1",
                secondary: "#0f172a",
              },
            },
          }}
        />
      </body>
    </html>
  );
}