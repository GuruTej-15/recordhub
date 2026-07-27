'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

const TAB_SESSION_KEY = 'recordhub:tab-session';
const PERIODIC_AUTH_CHECK_MS = 10 * 60 * 1000;
const PROTECTED_ROUTE_PREFIXES = ['/dashboard', '/profile/edit'];

function isProtectedRoute(pathname) {
  if (!pathname) return false;
  return PROTECTED_ROUTE_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

export function useSessionManager() {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    let mounted = true;

    const forceLogoutOnFreshOpen = async () => {
      try {
        await fetch('/api/auth/logout', {
          method: 'POST',
          credentials: 'include',
          cache: 'no-store',
          keepalive: true,
        });
      } catch {
        // Ignore network errors and continue to public home.
      }

      if (!mounted) return;

      sessionStorage.removeItem(TAB_SESSION_KEY);

      if (window.location.pathname !== '/') {
        router.replace('/');
      }
    };

    forceLogoutOnFreshOpen();

    return () => {
      mounted = false;
    };
  }, [router]);

  useEffect(() => {
    if (pathname?.startsWith('/auth')) {
      return;
    }

    if (!isProtectedRoute(pathname)) {
      return;
    }

    let mounted = true;

    const handleUnauthorized = () => {
      sessionStorage.removeItem(TAB_SESSION_KEY);
      toast.error('Your session has ended. Please log in again.');
      router.replace('/auth/login');
    };

    const requireFreshAuthIfTabWasClosed = async () => {
      const tabSession = sessionStorage.getItem(TAB_SESSION_KEY);

      // When this tab has an active marker, skip the extra auth round-trip.
      if (tabSession) {
        return;
      }

      try {
        const response = await fetch('/api/auth/me', {
          credentials: 'include',
          cache: 'no-store',
        });

        if (!mounted) return;

        if (response.status === 401) {
          handleUnauthorized();
          return;
        }

        if (!response.ok) {
          return;
        }

        // Auth cookie exists but tab marker does not: likely a reopened tab.
        await fetch('/api/auth/logout', { method: 'POST', credentials: 'include', keepalive: true });
        toast('For your security, please log in again.');
        router.replace('/auth/login');
      } catch {
        // Ignore transient network issues and let route-level guards handle auth.
      }
    };

    const periodicAuthCheck = async () => {
      const tabSession = sessionStorage.getItem(TAB_SESSION_KEY);
      if (!tabSession) return;

      try {
        const response = await fetch('/api/auth/me', {
          credentials: 'include',
          cache: 'no-store',
        });
        if (!mounted) return;

        if (response.status === 401) {
          handleUnauthorized();
        }
      } catch {
        // Ignore and retry on next interval.
      }
    };

    requireFreshAuthIfTabWasClosed();
    const intervalId = window.setInterval(periodicAuthCheck, PERIODIC_AUTH_CHECK_MS);

    return () => {
      mounted = false;
      window.clearInterval(intervalId);
    };
  }, [pathname, router]);

  return {
    tabSessionKey: TAB_SESSION_KEY,
  };
}
