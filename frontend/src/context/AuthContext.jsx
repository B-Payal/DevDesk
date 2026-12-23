import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  clearStoredAuth,
  extractApiError,
  getStoredToken,
  getStoredUser,
  setStoredAuth,
  setUnauthorizedHandler,
} from "../services/apiClient";
import { loginUser, registerUser } from "../services/authService";
import { ToastContext } from "./ToastContext";

export const AuthContext = createContext(null);

const isTokenExpired = (token) => {
  if (!token) return true;
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return true;
    const payload = JSON.parse(atob(parts[1].replace(/-/g, "+").replace(/_/g, "/")));
    if (!payload.exp) return false;
    return payload.exp * 1000 <= Date.now();
  } catch {
    return true;
  }
};

export const AuthProvider = ({ children }) => {
  const { toast } = useContext(ToastContext);
  const unauthorizedNotifiedRef = useRef(false);

  const [token, setToken] = useState(() => {
    const stored = getStoredToken();
    if (stored && !isTokenExpired(stored)) {
      return stored;
    }
    clearStoredAuth();
    return null;
  });

  const [user, setUser] = useState(() => {
    const storedToken = getStoredToken();
    if (!storedToken || isTokenExpired(storedToken)) {
      return null;
    }
    return getStoredUser();
  });

  const logout = useCallback((silent = false) => {
    clearStoredAuth();
    setToken(null);
    setUser(null);
    unauthorizedNotifiedRef.current = false;
    if (!silent) {
      toast.info("Signed out", "Your session has been closed.");
    }
  }, [toast]);

  useEffect(() => {
    setUnauthorizedHandler((message) => {
      if (unauthorizedNotifiedRef.current) return;
      unauthorizedNotifiedRef.current = true;
      clearStoredAuth();
      setToken(null);
      setUser(null);
      toast.error("Session expired", message || "Please sign in again.");
    });
    return () => setUnauthorizedHandler(null);
  }, [toast]);

  const login = useCallback(
    async ({ email, password }) => {
      const data = await loginUser({ email, password });
      if (!data?.token || !data?.user) {
        throw new Error("Invalid login response from server");
      }
      unauthorizedNotifiedRef.current = false;
      setStoredAuth(data.token, data.user);
      setToken(data.token);
      setUser(data.user);
      toast.success("Welcome back", `Signed in as ${data.user.name}`);
      return data;
    },
    [toast]
  );

  const register = useCallback(
    async ({ name, email, password }) => {
      try {
        const data = await registerUser({ name, email, password });
        toast.success(
          "Account created",
          "Sign in with your new credentials to continue."
        );
        return data;
      } catch (error) {
        throw new Error(extractApiError(error, "Registration failed"));
      }
    },
    [toast]
  );

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        isAuthenticated: Boolean(token && !isTokenExpired(token)),
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
