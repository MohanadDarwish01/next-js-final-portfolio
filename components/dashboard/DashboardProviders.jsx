'use client';

import { useEffect, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';

export default function DashboardProviders({ children, fontClass = '' }) {
  useEffect(() => {
    if (!fontClass) return;
    const classes = [...fontClass.split(/\s+/).filter(Boolean), 'font-studio'];
    document.body.classList.add(...classes);
    return () => {
      document.body.classList.remove(...classes);
    };
  }, [fontClass]);
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            refetchOnWindowFocus: false,
            retry: (failureCount, error) => {
              if (error?.status && [401, 403, 404, 422].includes(error.status)) {
                return false;
              }
              return failureCount < 1;
            },
          },
        },
      })
  );

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            background: '#111611',
            color: '#f4f7f4',
            border: '1px solid rgba(182, 240, 74, 0.28)',
            borderRadius: '14px',
            fontSize: '0.875rem',
          },
        }}
      />
    </QueryClientProvider>
  );
}
