'use client';

import { GoogleOAuthProvider } from '@react-oauth/google';
import { useSessionManager } from '@/hooks/useSessionManager';
import { useMemo } from 'react';

export function SessionProvider({ children }) {
  useSessionManager();
  
  const clientId = useMemo(() => process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID, []);
  
  if (!clientId) {
    console.error('Google Client ID is not set in environment variables');
    return <>{children}</>;
  }
  
  return (
    <GoogleOAuthProvider clientId={clientId}>
      {children}
    </GoogleOAuthProvider>
  );
}
