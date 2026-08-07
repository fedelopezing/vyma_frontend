"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Upload, Loader2, FileUp } from "lucide-react";
import { toast } from "react-toastify";
import { uploadStaffDocument } from "../_actions/upload-staff-document";
import { DOCUMENT_CATEGORIES } from "../_lib/constants";
import { UploadStaffDocumentSchema, type UploadStaffDocumentFormData } from "../_types";

interface Props {
  staffId: number;
}

export function StaffDocumentUploadModal({ staffId }: Props) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const form = useForm<UploadStaffDocumentFormData>({
    resolver: zodResolver(UploadStaffDocumentSchema),
    defaultValues: {
      title: "",
      category: "CEDULA",
      file: undefined,
    },
  });

  const onSubmit = (data: UploadStaffDocumentFormData) => {
    if (!data.file) {
      toast.error("Por favor selecciona un archivo (PDF o Imagen)");
      return;
    }

    const formData = new FormData();
    formData.append("file", data.file);

    startTransition(async () => {
      const res = await uploadStaffDocument(staffId, data.title.trim(), data.category, formData);

      if (res.success) {
        toast.success("Documento subido correctamente");
        form.reset();
        setOpen(false);
      } else {
        toast.error(res.error ?? "Error al subir el documento");
      }
    });
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(val) => {
        setOpen(val);
        if (!val) form.reset();
      }}
    >
      <DialogTrigger asChild>
        <Button className="gap-2 shadow-sm font-medium">
          <Upload className="h-4 w-4" />
          Subir Documento
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileUp className="h-5 w-5 text-primary" />
            Subir Documento al Legajo
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-2">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Título del documento *</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Ej: Fotocopia de Cédula (Anverso)"
                      disabled={isPending}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Categoría *</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                    disabled={isPending}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecciona una categoría" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {DOCUMENT_CATEGORIES.map((cat) => (
                        <SelectItem key={cat.value} value={cat.value}>
                          {cat.label}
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
              name="file"
              render={({ field: { value, onChange, ...fieldProps } }) => (
                <FormItem>
                  <FormLabel>Archivo (PDF o Imagen) *</FormLabel>
                  <FormControl>
                    <Input
                      type="file"
                      accept="image/*,application/pdf"
                      disabled={isPending}
                      onChange={(e) => {
                        const selectedFile = e.target.files?.[0] ?? null;
                        onChange(selectedFile);
                      }}
                      {...fieldProps}
                      value={undefined}
                    />
                  </FormControl>
                  {value && (
                    <p className="text-xs text-muted-foreground font-mono">
                      {value.name} ({(value.size / (1024 * 1024)).toFixed(2)} MB)
                    </p>
                  )}
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter className="pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                disabled={isPending}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={isPending} className="gap-2">
                {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                {isPending ? "Subiendo..." : "Guardar Documento"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
