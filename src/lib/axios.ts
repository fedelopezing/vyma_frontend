import axios from "axios";
import {getSession} from "next-auth/react";

const api = axios.create({
  baseURL: `${process.env.API_URL}/api/v1`,
  headers: {"Content-Type": "application/json"},
});

// Rutas públicas que no requieren token
const publicRoutes = ["/login", "/register"];

// Interceptor para añadir token de autorización excepto en rutas públicas
api.interceptors.request.use(
  async (config) => {
    const isPublicRoute = publicRoutes.some((route) =>
        config.url?.includes(route)
    );

    if (!isPublicRoute) {
      const session = await getSession();
      if (session?.access_token) {
        config.headers = config.headers || {};
        config.headers["Authorization"] = `Bearer ${session.access_token}`;
      }
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor para manejar errores
api.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response?.status === 401) {
        window.location.href = '/login';
      }
      return Promise.reject(error);
    }
);

export {api};