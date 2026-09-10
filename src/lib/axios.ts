import axios, { AxiosError, AxiosResponse, InternalAxiosRequestConfig } from "axios";
import { signOut } from "next-auth/react";
import { toast } from "react-toastify";

// ── Tipos y Aumentos ─────────────────────────────────────────────────────────

declare module "axios" {
  export interface InternalAxiosRequestConfig {
    _retry?: boolean;
  }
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
let cachedCompanyId: string | null = null;
let isRefreshing = false;
let failedQueue: Array<{ resolve: (token: string) => void; reject: (err: unknown) => void }> = [];

export const clearAuthCache = () => {
  cachedAccessToken = null;
  cachedCompanyId = null;
};

export const setAuthCache = (accessToken: string | null, companyId: string | null) => {
  cachedAccessToken = accessToken;
  cachedCompanyId = companyId;
};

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
 * Inyecta el token de autorización y el X-Company-Id en rutas protegidas.
 * Utiliza una caché en memoria para no penalizar el rendimiento con un fetch por petición.
 */
const onRequest = async (
  config: InternalAxiosRequestConfig,
): Promise<InternalAxiosRequestConfig> => {
  const isPublicRoute = publicRoutes.some((route) => config.url?.includes(route));

  if (!isPublicRoute && typeof window !== "undefined") {
    // Si no tenemos token o companyId en memoria, los traemos de la sesión
    if (!cachedAccessToken || !cachedCompanyId) {
      try {
        const response = await fetch("/api/auth/session");
        if (response.ok) {
          const session = await response.json();
          if (session?.accessToken) {
            cachedAccessToken = session.accessToken;
          }
          if (session?.companyUuid) {
            cachedCompanyId = session.companyUuid;
          } else if (session?.user?.company?.uuid) {
            cachedCompanyId = session.user.company.uuid;
          }
        }
      } catch (error) {
        console.error("Error obteniendo los datos de sesión:", error);
      }
    }

    if (cachedAccessToken) {
      config.headers.set("Authorization", `Bearer ${cachedAccessToken}`);
    }
    if (cachedCompanyId) {
      config.headers.set("X-Company-Id", cachedCompanyId);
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

  // Si es un error 401, estamos en el cliente (navegador) y aún no hemos reintentado
  if (
    typeof window !== "undefined" &&
    error.response?.status === 401 &&
    originalRequest &&
    !originalRequest._retry
  ) {
    // Si ya hay un refresh en curso, encolamos la petición
    if (isRefreshing) {
      return new Promise<string>((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      }).then((token) => {
        originalRequest.headers.set("Authorization", `Bearer ${token}`);
        if (cachedCompanyId) {
          originalRequest.headers.set("X-Company-Id", cachedCompanyId);
        }
        return api(originalRequest);
      });
    }

    // Iniciar el proceso de refresh
    originalRequest._retry = true;
    isRefreshing = true;

    try {
      // Forzar la actualización de la sesión de NextAuth (desencadena token rotation)
      const res = await fetch("/api/auth/session?update=true");
      if (!res.ok) {
        throw new Error("Fallo al renovar la sesión");
      }

      const session = await res.json();

      if (!session?.accessToken || session.error === "RefreshAccessTokenError") {
        throw new Error("Sesión inválida o expirada");
      }

      const accessToken = session.accessToken;

      // Actualizamos la caché en memoria y procesamos la cola pendiente
      cachedAccessToken = accessToken;
      if (session.companyUuid) {
        cachedCompanyId = session.companyUuid;
      }
      processQueue(null, accessToken);

      // Reintentamos la petición original fallida
      originalRequest.headers.set("Authorization", `Bearer ${accessToken}`);
      if (cachedCompanyId) {
        originalRequest.headers.set("X-Company-Id", cachedCompanyId);
      }
      return api(originalRequest);
    } catch (refreshError) {
      // Si el refresh falla (ej. refresh token expirado/revocado), limpiamos la caché y deslogueamos
      clearAuthCache();
      processQueue(refreshError, null);
      if (typeof window !== "undefined" && window.location.pathname !== "/login") {
        toast.error("Tu sesión ha expirado por inactividad. Por favor, vuelve a iniciar sesión.", {
          toastId: "session-expired",
        });
        signOut({ callbackUrl: "/login", redirect: true });
      }
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }

  // Si fue un 401 que ya se reintentó y volvió a fallar
  if (
    typeof window !== "undefined" &&
    error.response?.status === 401 &&
    originalRequest?._retry
  ) {
    clearAuthCache();
    if (window.location.pathname !== "/login") {
      toast.error("Tu sesión ha expirado por inactividad. Por favor, vuelve a iniciar sesión.", {
        toastId: "session-expired",
      });
      signOut({ callbackUrl: "/login", redirect: true });
    }
  }

  return Promise.reject(error);
};

// ── Registro de Interceptores ────────────────────────────────────────────────

api.interceptors.request.use(onRequest, (error) => Promise.reject(error));
api.interceptors.response.use((response: AxiosResponse) => response, onResponseError);

export { api };
