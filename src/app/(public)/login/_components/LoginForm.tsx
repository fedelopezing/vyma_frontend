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
                      <FormLabel className="text-xs text-muted-foreground ml-1">Email</FormLabel>
                      <FormControl>
                        <div className="relative group">
                          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <Mail className="h-[20px] w-[20px] text-muted-foreground group-focus-within:text-primary transition-colors duration-200" />
                          </div>
                          <Input
                            placeholder="nombre@ejemplo.com"
                            className="w-full pl-11 pr-4 h-12 bg-secondary/40 border-none rounded-xl text-foreground placeholder:text-muted-foreground/60 transition-all duration-200 outline-none focus-visible:ring-1 focus-visible:ring-primary/40 focus:bg-secondary/60"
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
                      <FormLabel className="text-xs text-muted-foreground ml-1">
                        Contraseña
                      </FormLabel>
                      <FormControl>
                        <div className="relative group">
                          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <Lock className="h-[20px] w-[20px] text-muted-foreground group-focus-within:text-primary transition-colors duration-200" />
                          </div>
                          <Input
                            type={showPassword ? "text" : "password"}
                            placeholder="••••••••"
                            className="w-full pl-11 pr-12 h-12 bg-secondary/40 border-none rounded-xl text-foreground placeholder:text-muted-foreground/60 transition-all duration-200 outline-none focus-visible:ring-1 focus-visible:ring-primary/40 focus:bg-secondary/60"
                            {...field}
                            autoComplete="off"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute inset-y-0 right-0 pr-4 flex items-center text-muted-foreground hover:text-foreground transition-colors duration-200"
                          >
                            {showPassword ? (
                              <EyeOff className="h-[20px] w-[20px]" />
                            ) : (
                              <Eye className="h-[20px] w-[20px]" />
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
                  submitText="Iniciar Sesión"
                  loadingText="Iniciando..."
                  className="w-full h-12 bg-primary text-primary-foreground font-semibold rounded-xl hover:bg-primary/95 active:scale-[0.98] transition-all duration-200 mt-6"
                />
              </form>
            </Form>

            <p className="text-xs text-muted-foreground text-center mt-6">
              ¿Olvidaste tu contraseña?{" "}
              <Link
                href="/forgot-password"
                className="text-primary font-medium transition-colors hover:text-primary/80"
              >
                Recuperar
              </Link>
            </p>

            <div className="w-full flex items-center gap-4 py-2 mt-6">
              <div className="h-[1px] flex-1 bg-border/40"></div>
              <span className="text-xs text-muted-foreground/60 font-medium">o accede con</span>
              <div className="h-[1px] flex-1 bg-border/40"></div>
            </div>

            <div className="grid grid-cols-2 gap-3 w-full mt-4">
              <button
                type="button"
                className="flex items-center justify-center gap-2 py-3 px-4 bg-secondary/35 border border-border/10 rounded-xl hover:bg-secondary/60 active:scale-[0.98] transition-all duration-200"
              >
                <GoogleIcon />
                <span className="text-xs font-medium text-foreground">Google</span>
              </button>
              <button
                type="button"
                className="flex items-center justify-center gap-2 py-3 px-4 bg-secondary/35 border border-border/10 rounded-xl hover:bg-secondary/60 active:scale-[0.98] transition-all duration-200"
              >
                <Key className="h-4 w-4 text-muted-foreground" />
                <span className="text-xs font-medium text-foreground">SSO</span>
              </button>
            </div>
          </div>
        </div>
      </main>

      <footer className="absolute bottom-6 left-0 right-0 flex justify-center pointer-events-none">
        <div className="pointer-events-auto">
          <a
            className="text-[11px] text-muted-foreground/50 hover:text-muted-foreground transition-colors duration-200"
            href="#"
          >
            © 2024 Vyma Admin Suite • Ayuda
          </a>
        </div>
      </footer>
    </div>
  );
}
