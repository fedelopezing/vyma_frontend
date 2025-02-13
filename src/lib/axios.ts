import axios from "axios";
import { getSession } from "next-auth/react";

const api = axios.create({
  baseURL: `${process.env.API_URL}/api`,
  headers: {"Content-Type":"application/json"},
});

// Lista de rutas públicas (no requieren token)
const publicRoutes = [
  '/login',
  '/register',
];

// Interceptor para añadir token de autorización excepto en rutas públicas
api.interceptors.request.use(async (config) => {
  const isPublicRoute = publicRoutes.some(route =>
      config.url?.includes(route)
  );

  if (!isPublicRoute) {
    const session = await getSession();
    if (session?.accessToken) {
      config.headers['Authorization'] = `Bearer ${session.accessToken}`;
    }
  }

  return config;
}, (error) => {
  return Promise.reject(error);
});

// Interceptor para manejar errores
api.interceptors.response.use(
    (response) => response,
    (error) => {
      // Manejo de errores de autorización
      if (error.response?.status === 401) {
        // Puedes redirigir al login o manejar el error como prefieras
        window.location.href = '/auth/login';
      }
      return Promise.reject(error);
    }
);

export { api };