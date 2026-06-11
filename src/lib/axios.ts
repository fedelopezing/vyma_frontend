import axios, { AxiosError, AxiosResponse, InternalAxiosRequestConfig } from "axios";

// ── Tipos y Aumentos ─────────────────────────────────────────────────────────

declare module "axios" {
  export interface InternalAxiosRequestConfig {
    _retry?: boolean;
  }
}

interface AuthTokens {
  access_token: string;
}

// ── Configuración Base ───────────────────────────────────────────────────────

const publicRoutes = ["/login", "/register", "/activate"];
const url = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3100";

const api = axios.create({
  baseURL: `${url}/api/v1`,
  headers: { "Content-Type": "application/json" },
});

// ── Estado en Memoria (Caché & Colas) ────────────────────────────────────────

let cachedAccessToken: string | null = null;
let isRefreshing = false;
let failedQueue: Array<{ resolve: (token: string) => void; reject: (err: unknown) => void }> = [];

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach((promise) => {
    if (error) {
      promise.reject(error);
    } else {
      promise.resolve(token!);
    }
  });
  failedQueue = [];
};

// ── Interceptores Extraídos ──────────────────────────────────────────────────

/**
 * Interceptor de Petición (Request)
 * Inyecta el token de autorización en rutas protegidas.
 * Utiliza una caché en memoria para no penalizar el rendimiento con un fetch por petición.
 */
const onRequest = async (
  config: InternalAxiosRequestConfig,
): Promise<InternalAxiosRequestConfig> => {
  const isPublicRoute = publicRoutes.some((route) => config.url?.includes(route));

  if (!isPublicRoute && typeof window !== "undefined") {
    // Si no tenemos token en memoria, lo vamos a buscar una sola vez
    if (!cachedAccessToken) {
      try {
        const response = await fetch("/api/auth/session");
        if (response.ok) {
          const session = await response.json();
          if (session?.access_token) {
            cachedAccessToken = session.access_token;
          }
        }
      } catch (error) {
        console.error("Error obteniendo el token de sesión:", error);
      }
    }

    if (cachedAccessToken) {
      config.headers.set("Authorization", `Bearer ${cachedAccessToken}`);
    }
  }

  return config;
};

/**
 * Interceptor de Error en Respuesta (Response Error)
 * Maneja el patrón "retry after refresh" para tokens expirados (401).
 */
const onResponseError = async (error: AxiosError): Promise<unknown> => {
  const originalRequest = error.config as InternalAxiosRequestConfig | undefined;

  // Si es un error 401 y aún no hemos reintentado esta petición
  if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
    // Si ya hay un refresh en curso, encolamos la petición
    if (isRefreshing) {
      return new Promise<string>((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      }).then((token) => {
        originalRequest.headers.set("Authorization", `Bearer ${token}`);
        return api(originalRequest);
      });
    }

    // Iniciar el proceso de refresh
    originalRequest._retry = true;
    isRefreshing = true;

    try {
      const res = await fetch("/api/auth/refresh", { method: "POST" });
      if (!res.ok) {
        throw new Error("Fallo al renovar el token");
      }

      const { access_token } = (await res.json()) as AuthTokens;

      // Actualizamos la caché en memoria y procesamos la cola pendiente
      cachedAccessToken = access_token;
      processQueue(null, access_token);

      // Reintentamos la petición original fallida
      originalRequest.headers.set("Authorization", `Bearer ${access_token}`);
      return api(originalRequest);
    } catch (refreshError) {
      // Si el refresh falla (ej. refresh token expirado), limpiamos la caché y deslogueamos
      cachedAccessToken = null;
      processQueue(refreshError, null);
      if (typeof window !== "undefined") {
        window.location.href = "/login";
      }
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }

  return Promise.reject(error);
};

// ── Registro de Interceptores ────────────────────────────────────────────────

api.interceptors.request.use(onRequest, (error) => Promise.reject(error));
api.interceptors.response.use((response: AxiosResponse) => response, onResponseError);

export { api };
