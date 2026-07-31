"use client";

import { useEffect, useRef } from "react";

/**
 * Hook personalizado para manejar el efecto de movimiento (parallax) del fondo de login
 * basado en las coordenadas del ratón.
 */
export function useMouseParallax() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 15;
      const y = (e.clientY / window.innerHeight - 0.5) * 15;
      if (containerRef.current) {
        containerRef.current.style.backgroundPosition = `${50 + x}% ${50 + y}%`;
      }
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return containerRef;
}
