'use client';

import { GoogleLogin } from '@react-oauth/google';
import { useEffect, useState } from 'react';

export function GoogleLoginButton({ onSuccess, onError, width = '370', size = 'large' }) {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return null;
  }

  return (
    <GoogleLogin
      onSuccess={onSuccess}
      onError={onError}
      width={width}
      theme="dark"
      size={size}
    />
  );
}
