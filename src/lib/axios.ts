import axios from "axios";

// Rutas públicas que no requieren autenticación
const publicRoutes = ["/login", "/register"];
const url = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3100";

const api = axios.create({
  baseURL: `${url}/api/v1`,
  headers: { "Content-Type": "application/json" },
});

// Interceptor para añadir token de autorización solo en rutas privadas
api.interceptors.request.use(
  async (config) => {
    const isPublicRoute = publicRoutes.some((route) => config.url?.includes(route));

    if (!isPublicRoute && typeof window !== "undefined") {
      try {
        // Obtener el token de sesión desde el endpoint local (solo en cliente)
        const response = await fetch("/api/auth/session");
        const session = await response.json();

        if (session?.access_token) {
          config.headers = config.headers || {};
          config.headers["Authorization"] = `Bearer ${session.access_token}`;
        }
      } catch (error) {
        console.error("Error obteniendo el token de sesión:", error);
      }
    }

    return config;
  },
  (error) => Promise.reject(error),
);

// Patrón "retry once after refresh" — evita bucles infinitos
let isRefreshing = false;
let failedQueue: Array<{ resolve: (token: string) => void; reject: (err: unknown) => void }> = [];

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach((p) => (error ? p.reject(error) : p.resolve(token!)));
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers["Authorization"] = `Bearer ${token}`;
          return api(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const res = await fetch("/api/auth/refresh", { method: "POST" });
        if (!res.ok) throw new Error("Refresh failed");

        const { access_token } = await res.json();
        processQueue(null, access_token);
        originalRequest.headers["Authorization"] = `Bearer ${access_token}`;
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        if (typeof window !== "undefined") window.location.href = "/login";
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export { api };
