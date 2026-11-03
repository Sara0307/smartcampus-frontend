import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '../features/auth/AuthContext';
import { ProtectedRoute } from '../routes/ProtectedRoute';
import { BrowserRouter } from 'react-router-dom';

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false } },
});

const AllProviders = ({ children }: { children: React.ReactNode }) => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <BrowserRouter>
        {children}
      </BrowserRouter>
    </AuthProvider>
  </QueryClientProvider>
);

describe('ProtectedRoute', () => {
  it('should redirect to login if not authenticated', () => {
    render(
      <AllProviders>
        <ProtectedRoute>
          <div>Protected Content</div>
        </ProtectedRoute>
      </AllProviders>
    );
    expect(screen.queryByText('Protected Content')).toBeUndefined();
  });
});
