import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import './index.css';
import App from './App.tsx';
import { worker } from './mocks/browser';

const queryClient = new QueryClient();

async function prepare() {
  if (import.meta.env.VITE_USE_MOCK === 'true') {
    try {
      await worker.start();
    } catch (err) {
      console.error('MSW failed to start:', err);
    }
  }
}

prepare().then(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <App />
      </QueryClientProvider>
    </StrictMode>
  );
});
