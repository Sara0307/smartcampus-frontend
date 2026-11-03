import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '../features/auth/AuthContext';
import { ReservationForm } from '../features/reservations/ReservationForm';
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

vi.mock('../api/client', () => ({
  default: {
    post: vi.fn(),
  },
}));

describe('ReservationForm', () => {
  it('should show error if endTime is before startTime', async () => {
    render(
      <AllProviders>
        <ReservationForm roomId="r1" roomName="Amphi A" />
      </AllProviders>
    );

    const startInput = screen.getByLabelText(/début/i);
    const endInput = screen.getByLabelText(/fin/i);

    fireEvent.change(startInput, {
      target: { value: '2026-11-03T10:00' },
    });
    fireEvent.change(endInput, {
      target: { value: '2026-11-03T08:00' },
    });

    fireEvent.click(screen.getByText(/confirmer la réservation/i));

    await waitFor(() => {
      expect(screen.getByText(/l'heure de fin doit être strictement après l'heure de début/i)).toBeDefined();
    }, { timeout: 2000 });
  });
});
