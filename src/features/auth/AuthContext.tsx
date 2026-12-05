import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { User } from "../../api/types";
import { useQueryClient } from "@tanstack/react-query";
import apiClient from "../../api/client";

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (token: string, user: User) => void;
  logout: () => Promise<void>;
  updateUser: (user: User) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(() =>
    sessionStorage.getItem("auth_token"),
  );
  const [isLoading, setIsLoading] = useState(
    () => !!sessionStorage.getItem("auth_token"),
  );

  useEffect(() => {
    const onExpired = () => {
      queryClient.clear();
      sessionStorage.removeItem("auth_token");
      setToken(null);
      setUser(null);
    };
    window.addEventListener("auth-expired", onExpired);
    return () => window.removeEventListener("auth-expired", onExpired);
  }, [queryClient]);

  useEffect(() => {
    const stored = sessionStorage.getItem("auth_token");
    if (!stored) return;
    let cancelled = false;
    apiClient
      .get("/auth/me")
      .then(({ data }) => {
        if (!cancelled) setUser(data.user);
      })
      .catch(() => {
        if (!cancelled) {
          sessionStorage.removeItem("auth_token");
          setToken(null);
          setUser(null);
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const login = (newToken: string, newUser: User) => {
    queryClient.clear();
    sessionStorage.setItem("auth_token", newToken);
    setToken(newToken);
    setUser(newUser);
    setIsLoading(false);
  };

  const logout = async () => {
    try {
      await apiClient.post("/auth/logout");
    } catch {
      // La session locale est effacée même si l'API est injoignable.
    } finally {
      queryClient.clear();
      sessionStorage.removeItem("auth_token");
      setToken(null);
      setUser(null);
    }
  };

  const updateUser = (next: User) => setUser(next);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        isAuthenticated: !!user,
        login,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};
