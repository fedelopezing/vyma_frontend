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

    if (!isPublicRoute) {
      try {
        // Obtener el token de sesión desde el endpoint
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
  (error) => Promise.reject(error)
);

// Interceptor para manejar errores de autenticación
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export { api };
