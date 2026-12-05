import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "./index.css";
import App from "./App.tsx";

const queryClient = new QueryClient();

async function prepare() {
  if (import.meta.env.VITE_USE_MOCK === "true") {
    try {
      const { worker } = await import("./mocks/browser");
      await worker.start();
    } catch (err) {
      throw err;
    }
  }
}

prepare()
  .then(() => {
    createRoot(document.getElementById("root")!).render(
      <StrictMode>
        <QueryClientProvider client={queryClient}>
          {import.meta.env.VITE_USE_MOCK === "true" && (
            <div className="bg-amber-100 text-amber-900 text-center p-2 text-sm">
              Mode démonstration — données simulées
            </div>
          )}
          <App />
        </QueryClientProvider>
      </StrictMode>,
    );
  })
  .catch(() => {
    document.getElementById("root")!.textContent =
      "Impossible de démarrer le mode démonstration.";
  });
