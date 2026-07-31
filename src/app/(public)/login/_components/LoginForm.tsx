"use client";

import { Eye, EyeOff, Key, Lock, Mail } from "lucide-react";
import { useState } from "react";
import { ButtonLoader } from "@/components/ui/button-loader";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useLoginForm } from "../_hooks/useLoginForm";
import { useMouseParallax } from "../_hooks/useMouseParallax";
import { GoogleIcon } from "./GoogleIcon";
import { LoginHero } from "./LoginHero";
import Link from "next/link";
import styles from "./LoginForm.module.css";

export function LoginForm() {
  const { form, isPending, onSubmit } = useLoginForm();
  const [showPassword, setShowPassword] = useState(false);
  const containerRef = useMouseParallax();

  return (
    <div
      ref={containerRef}
      className={`relative min-h-screen w-full flex items-center justify-center bg-background p-4 overflow-hidden transition-all duration-300 ${styles.loginContainer}`}
    >
      {/* Subtle Background Glow */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-10">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary blur-[120px] rounded-full"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-teal-500 blur-[120px] rounded-full"></div>
      </div>

      <main className="w-full max-w-[420px] z-10 pt-2">
        <div className="bg-background sm:bg-card/20 sm:backdrop-blur-xl sm:border sm:border-border/20 p-6 sm:p-10 rounded-2xl sm:shadow-2xl sm:shadow-black/50 transition-all duration-300 animate-in fade-in slide-in-from-bottom-4 duration-1000">
          <LoginHero />

          <div className="w-full">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem className="space-y-1.5">
                      <FormLabel className="text-xs font-medium text-muted-foreground ml-1">
                        Correo corporativo
                      </FormLabel>
                      <FormControl>
                        <div className="relative group">
                          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <Mail className="h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors duration-200" />
                          </div>
                          <Input
                            placeholder="tu.nombre@empresa.com"
                            className="w-full pl-11 pr-4 h-12 bg-secondary/40 border border-border/40 rounded-xl text-foreground placeholder:text-muted-foreground/50 transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus:bg-secondary/60"
                            {...field}
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem className="space-y-1.5">
                      <FormLabel className="text-xs font-medium text-muted-foreground ml-1">
                        Contraseña de acceso
                      </FormLabel>
                      <FormControl>
                        <div className="relative group">
                          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <Lock className="h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors duration-200" />
                          </div>
                          <Input
                            type={showPassword ? "text" : "password"}
                            placeholder="••••••••"
                            className="w-full pl-11 pr-12 h-12 bg-secondary/40 border border-border/40 rounded-xl text-foreground placeholder:text-muted-foreground/50 transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus:bg-secondary/60"
                            {...field}
                            autoComplete="off"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                            className="absolute inset-y-0 right-0 pr-4 flex items-center text-muted-foreground hover:text-foreground transition-colors duration-200 cursor-pointer"
                          >
                            {showPassword ? (
                              <EyeOff className="h-5 w-5" />
                            ) : (
                              <Eye className="h-5 w-5" />
                            )}
                          </button>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <ButtonLoader
                  isPending={isPending}
                  submitText="Ingresar a la Plataforma"
                  loadingText="Autenticando..."
                  className="w-full h-12 bg-primary text-primary-foreground font-semibold rounded-xl hover:opacity-90 active:scale-[0.98] transition-all duration-200 mt-6 shadow-md shadow-primary/20 hover:shadow-lg hover:shadow-primary/30"
                />
              </form>
            </Form>

            <p className="text-xs text-muted-foreground text-center mt-6">
              ¿Problemas para acceder?{" "}
              <Link
                href="/forgot-password"
                className="text-primary font-semibold transition-colors hover:underline"
              >
                Recuperar clave
              </Link>
            </p>

            <div className="w-full flex items-center gap-4 py-2 mt-6">
              <div className="h-[1px] flex-1 bg-border/40"></div>
              <span className="text-xs text-muted-foreground/70 font-medium">
                o accede con identidad
              </span>
              <div className="h-[1px] flex-1 bg-border/40"></div>
            </div>

            <div className="grid grid-cols-2 gap-3 w-full mt-4">
              <button
                type="button"
                className="flex items-center justify-center gap-2 py-3 px-4 bg-secondary/40 border border-border/40 rounded-xl hover:bg-secondary/80 active:scale-[0.98] transition-all duration-200 cursor-pointer"
              >
                <GoogleIcon />
                <span className="text-xs font-semibold text-foreground">Google</span>
              </button>
              <button
                type="button"
                className="flex items-center justify-center gap-2 py-3 px-4 bg-secondary/40 border border-border/40 rounded-xl hover:bg-secondary/80 active:scale-[0.98] transition-all duration-200 cursor-pointer"
              >
                <Key className="h-4 w-4 text-primary" />
                <span className="text-xs font-semibold text-foreground">SSO Enterprise</span>
              </button>
            </div>
          </div>
        </div>
      </main>

      <footer className="absolute bottom-6 left-0 right-0 flex justify-center pointer-events-none">
        <div className="pointer-events-auto">
          <a
            className="text-xs text-muted-foreground/60 hover:text-muted-foreground transition-colors duration-200"
            href="#"
          >
            © 2026 Vyma Enterprise Platform • Ayuda & Términos
          </a>
        </div>
      </footer>
    </div>
  );
}
