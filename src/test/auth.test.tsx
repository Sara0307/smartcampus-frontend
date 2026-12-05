import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '../features/auth/AuthContext';
import { LoginPage } from '../features/auth/LoginPage';
import { BrowserRouter } from 'react-router-dom';
import { AxiosError } from 'axios';
import apiClient from '../api/client';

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

vi.mock('../api/client', () => ({
  default: {
    post: vi.fn(),
    get: vi.fn(),
  },
}));

describe('LoginPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sessionStorage.clear();
  });

  it('should show validation errors for empty fields', async () => {
    render(<AllProviders><LoginPage /></AllProviders>);

    fireEvent.click(screen.getByText(/se connecter/i));

    await waitFor(() => {
      expect(screen.getByText(/l'email est requis/i)).toBeDefined();
      expect(screen.getByText(/le mot de passe est requis/i)).toBeDefined();
    });
  });

  it('should show error message on failed login', async () => {
    const error = new AxiosError('Invalid credentials');
    Object.assign(error, { response: { data: { error: { message: 'Email ou mot de passe incorrect' } } } });
    vi.mocked(apiClient.post).mockRejectedValueOnce(error);

    render(<AllProviders><LoginPage /></AllProviders>);

    fireEvent.change(screen.getByPlaceholderText(/etudiant@smartcampus.ma/i), {
      target: { value: 'wrong@mail.com' },
    });
    fireEvent.change(screen.getByLabelText(/^mot de passe$/i), {
      target: { value: 'wrongpass' },
    });

    fireEvent.click(screen.getByText(/se connecter/i));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Email ou mot de passe incorrect');
    });
  });
});
