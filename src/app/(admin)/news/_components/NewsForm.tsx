"use client";

import Image from "next/image";
import {
  Loader2,
  Image as ImageIcon,
  Settings2,
  Globe,
  X,
  FileText,
  CheckCircle2,
  UploadCloud,
} from "lucide-react";

import type { NewsFormData } from "../_types";
import { useNewsForm } from "../_hooks/use-news-form";
import { NEWS_CATEGORY_OPTIONS, NEWS_STATUS_OPTIONS } from "../_lib/constants";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RichTextEditor } from "./RichTextEditor";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { TranslateButton } from "./TranslateButton";

interface NewsFormProps {
  initialData?: NewsFormData & { id?: string };
}

export function NewsForm({ initialData }: NewsFormProps) {
  const {
    form,
    isEditMode,
    isUploading,
    isSubmitting,
    handleSubmit,
    handleImageUpload,
    handleRemoveImage,
    handleCancel,
  } = useNewsForm({ initialData });

  return (
    <Form {...form}>
      <form
        onSubmit={handleSubmit}
        className="space-y-8 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-500"
      >
        {/* Settings Generales */}
        <Card className="border-border/40 shadow-sm overflow-hidden">
          <CardHeader className="bg-muted/30 border-b border-border/40 pb-5">
            <div className="flex items-center gap-2">
              <Settings2 className="w-5 h-5 text-primary" />
              <CardTitle className="text-lg">Configuración General</CardTitle>
            </div>
            <CardDescription>
              Define la categoría, el estado de publicación y la imagen principal.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="categoria"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-muted-foreground uppercase text-[10px] tracking-wider font-semibold">
                      Categoría
                    </FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="transition-all duration-200 focus:ring-primary/20">
                          <SelectValue placeholder="Selecciona una categoría" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {NEWS_CATEGORY_OPTIONS.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="estado"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-muted-foreground uppercase text-[10px] tracking-wider font-semibold">
                      Estado
                    </FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="transition-all duration-200 focus:ring-primary/20">
                          <SelectValue placeholder="Estado de la publicación" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {NEWS_STATUS_OPTIONS.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="imagenPortada"
                render={({ field }) => (
                  <FormItem className="col-span-1 md:col-span-2 mt-2">
                    <FormLabel className="text-muted-foreground uppercase text-[10px] tracking-wider font-semibold flex items-center gap-1.5">
                      <ImageIcon className="w-3.5 h-3.5" /> Imagen de Portada
                    </FormLabel>
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                      <FormControl>
                        <Input
                          placeholder="https://ejemplo.com/imagen.jpg o sube un archivo local..."
                          className="transition-all duration-200 focus:ring-primary/20 flex-1"
                          {...field}
                        />
                      </FormControl>
                      <div className="relative w-full sm:w-auto shrink-0">
                        <Button
                          type="button"
                          variant="secondary"
                          disabled={isUploading}
                          className="w-full sm:w-auto cursor-pointer shadow-sm hover:bg-secondary/80 transition-all duration-200"
                        >
                          {isUploading ? (
                            <Loader2 className="h-4 w-4 animate-spin mr-2" />
                          ) : (
                            <UploadCloud className="h-4 w-4 mr-2 text-primary" />
                          )}
                          Subir Archivo
                        </Button>
                        <input
                          type="file"
                          accept="image/*"
                          className="absolute inset-0 opacity-0 cursor-pointer"
                          onChange={handleImageUpload}
                          disabled={isUploading}
                        />
                      </div>
                    </div>
                    <FormDescription>
                      La imagen recomendada debe tener formato 16:9.
                    </FormDescription>
                    {field.value && (
                      <div className="mt-4 relative w-full max-w-md aspect-video rounded-xl overflow-hidden border border-border/40 shadow-sm group bg-muted">
                        <Image
                          src={field.value}
                          alt="Vista previa"
                          fill
                          sizes="(max-width: 768px) 100vw, 33vw"
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                          unoptimized
                        />
                        <button
                          type="button"
                          onClick={handleRemoveImage}
                          className="absolute top-2 right-2 p-1.5 rounded-full bg-background/80 hover:bg-background text-foreground backdrop-blur-xs shadow-xs transition-all duration-200 opacity-0 group-hover:opacity-100 z-20"
                          title="Eliminar imagen"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </CardContent>
        </Card>

        {/* Tabs de Idiomas */}
        <Card className="border-border/40 shadow-sm overflow-hidden">
          <CardHeader className="bg-muted/30 border-b border-border/40 pb-5">
            <div className="flex items-center gap-2">
              <Globe className="w-5 h-5 text-primary" />
              <CardTitle className="text-lg">Contenido Multilingüe</CardTitle>
            </div>
            <div className="flex items-center justify-between gap-4">
              <CardDescription>
                Escribe el contenido principal en Español. El Inglés es opcional.
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="p-6">
            <Tabs defaultValue="es" className="w-full">
              <TabsList className="grid w-full grid-cols-2 max-w-sm p-1 bg-muted/50 rounded-lg">
                <TabsTrigger
                  value="es"
                  className="rounded-md transition-all duration-200 data-[state=active]:shadow-sm data-[state=active]:bg-background"
                >
                  Español (ES)
                </TabsTrigger>
                <TabsTrigger
                  value="en"
                  className="rounded-md transition-all duration-200 data-[state=active]:shadow-sm data-[state=active]:bg-background"
                >
                  Inglés (EN)
                </TabsTrigger>
              </TabsList>

              <TabsContent value="es" className="space-y-6 mt-6 animate-in fade-in duration-300">
                <FormField
                  control={form.control}
                  name="tituloEs"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-muted-foreground uppercase text-[10px] tracking-wider font-semibold">
                        Título de la Noticia
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Ej. Nueva alianza estratégica..."
                          className="font-medium text-base transition-all duration-200 focus:ring-primary/20"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="resumenEs"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-muted-foreground uppercase text-[10px] tracking-wider font-semibold">
                        Resumen Corto
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Un párrafo breve para listados..."
                          className="transition-all duration-200 focus:ring-primary/20"
                          {...field}
                        />
                      </FormControl>
                      <FormDescription>
                        Aparecerá en las tarjetas de la grilla de noticias.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Separator className="bg-border/40 my-6" />

                <FormField
                  control={form.control}
                  name="contenidoEs"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-muted-foreground uppercase text-[10px] tracking-wider font-semibold flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5" /> Cuerpo de la Noticia
                      </FormLabel>
                      <FormControl>
                        <div className="rounded-xl overflow-hidden border border-border/40 focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 transition-all duration-200">
                          <RichTextEditor value={field.value} onChange={field.onChange} />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </TabsContent>

              <TabsContent value="en" className="space-y-6 mt-6 animate-in fade-in duration-300">
                <div className="flex items-center justify-end mb-4">
                  <TranslateButton />
                </div>
                
                <FormField
                  control={form.control}
                  name="tituloEn"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-muted-foreground uppercase text-[10px] tracking-wider font-semibold">
                        Title (English)
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="e.g. New strategic alliance..."
                          className="font-medium text-base transition-all duration-200 focus:ring-primary/20"
                          {...field}
                          value={field.value || ""}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="resumenEn"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-muted-foreground uppercase text-[10px] tracking-wider font-semibold">
                        Short Summary (English)
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="A brief paragraph for lists..."
                          className="transition-all duration-200 focus:ring-primary/20"
                          {...field}
                          value={field.value || ""}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Separator className="bg-border/40 my-6" />

                <FormField
                  control={form.control}
                  name="contenidoEn"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-muted-foreground uppercase text-[10px] tracking-wider font-semibold flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5" /> Full Content (English)
                      </FormLabel>
                      <FormControl>
                        <div className="rounded-xl overflow-hidden border border-border/40 focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 transition-all duration-200">
                          <RichTextEditor value={field.value || ""} onChange={field.onChange} />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* Floating Actions Bar (Bottom) */}
        <div className="sticky bottom-4 right-0 left-0 bg-background/80 backdrop-blur-md border border-border/60 shadow-lg p-4 rounded-xl flex justify-between items-center z-40 transition-all duration-300">
          <div>
            {isEditMode ? (
              <p className="text-sm text-muted-foreground hidden sm:block font-medium">
                Editando noticia existente
              </p>
            ) : (
              <p className="text-sm text-muted-foreground hidden sm:block font-medium">
                Creando nueva noticia
              </p>
            )}
          </div>
          <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              className="rounded-full shadow-sm hover:bg-destructive/10 hover:text-destructive hover:border-destructive/30 transition-colors"
            >
              <X className="w-4 h-4 mr-1.5" />
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="rounded-full shadow-sm hover:shadow-md transition-all duration-200 active:scale-[0.98]"
            >
              {isSubmitting ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <CheckCircle2 className="mr-2 h-4 w-4" />
              )}
              {isEditMode ? "Guardar Cambios" : "Publicar Noticia"}
            </Button>
          </div>
        </div>
      </form>
    </Form>
  );
}
