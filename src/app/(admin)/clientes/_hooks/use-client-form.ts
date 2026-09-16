"use client";

import { useState, useEffect, useCallback } from "react";
import { useForm, useWatch, type FieldErrors } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { ClientType, TaxCondition } from "@/@core";
import { capitalize } from "@/lib";
import { ClientSchema, type ClientFormData } from "../_types";
import { createClient } from "../_actions/create-client";
import { updateClient } from "../_actions/update-client";
import { createEstablishment } from "../_actions/create-establishment";
import { useTaxpayerLookup } from "./use-taxpayer-lookup";
import {
  FISCAL_FIELDS,
  CONTACT_FIELDS,
  DOMICILE_FIELDS,
  parseTaxpayerName,
  formatClientPayload,
} from "../_utils/client-form.utils";

interface UseClientFormOptions {
  initialData?: ClientFormData & { id: string };
}

export function useClientForm({ initialData }: UseClientFormOptions = {}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<string>("fiscal");

  const [createHeadquarters, setCreateHeadquarters] = useState<boolean>(true);
  const [headquartersCoords, setHeadquartersCoords] = useState<{
    lat?: number;
    lon?: number;
  } | null>(null);

  const form = useForm<ClientFormData>({
    resolver: zodResolver(ClientSchema),
    defaultValues: initialData || {
      clientType: ClientType.PERSONA_FISICA,
      ruc: "",
      businessName: "",
      fantasyName: "",
      taxCondition: TaxCondition.IVA_10,
      businessForm: undefined,
      firstName: "",
      lastName: "",
      birthDate: "",
      emailPrimary: "",
      emailSecondary: "",
      phone: "",
      fiscalAddress: {
        displayName: "",
        addressLine1: "",
        addressLine2: "",
        street: "",
        housenumber: "",
        district: "",
        city: "",
        state: "",
        postcode: "",
        country: "",
        latitude: undefined,
        longitude: undefined,
        resultType: "",
      },
    },
  });

  const clientType = useWatch({ control: form.control, name: "clientType" });
  const errors = form.formState.errors;

  // ── Taxpayer Lookup & Debounce ──────────────────────────────────
  const [debouncedRuc, setDebouncedRuc] = useState<string>("");
  const rawRuc = useWatch({ control: form.control, name: "ruc" });

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedRuc(rawRuc || ""), 600);
    return () => clearTimeout(timer);
  }, [rawRuc]);

  const {
    data: taxpayerData,
    isFetching: isLookingUp,
    isError: isLookupError,
  } = useTaxpayerLookup(debouncedRuc);

  // Efecto de autocompletado desde DNIT / TuRuc
  useEffect(() => {
    if (initialData) return; // No sobrescribir datos existentes en edición
    if (!taxpayerData) return;

    if (taxpayerData.found) {
      if (taxpayerData.ruc) {
        form.setValue("ruc", taxpayerData.ruc, { shouldValidate: true });
      }

      if (taxpayerData.businessName) {
        const formattedName = capitalize(taxpayerData.businessName);
        form.setValue("businessName", formattedName, { shouldValidate: true });
        const { lastName, firstName } = parseTaxpayerName(taxpayerData.businessName);
        if (lastName) form.setValue("lastName", lastName, { shouldValidate: true });
        if (firstName) form.setValue("firstName", firstName, { shouldValidate: true });
      }

      if (taxpayerData.taxpayerType === "PERSONA_JURIDICA") {
        form.setValue("clientType", ClientType.PERSONA_JURIDICA, { shouldValidate: false });
      } else {
        form.setValue("clientType", ClientType.PERSONA_FISICA, { shouldValidate: false });
      }

      if (taxpayerData.address) {
        form.setValue("fiscalAddress.displayName", taxpayerData.address, { shouldValidate: false });
        form.setValue("fiscalAddress.addressLine1", taxpayerData.address, {
          shouldValidate: false,
        });
        form.setValue(
          "fiscalAddress",
          {
            displayName: taxpayerData.address,
            addressLine1: taxpayerData.address,
          },
          { shouldValidate: false },
        );
      }

      toast.success(`Contribuyente encontrado: ${taxpayerData.businessName || taxpayerData.ruc}`);
    } else if (taxpayerData.manualEntryRequired) {
      if (taxpayerData.ruc) {
        form.setValue("ruc", taxpayerData.ruc, { shouldValidate: false });
      }
      toast.warning("Contribuyente no encontrado en el padrón. Completa los datos manualmente.");
    }
  }, [taxpayerData, form, initialData]);

  useEffect(() => {
    if (isLookupError) {
      toast.warning("No se pudo consultar el padrón tributario. Ingresa los datos manualmente.");
    }
  }, [isLookupError]);

  // ── Conteo de errores por pestaña ──────────────────────────────
  const fiscalErrorsCount = FISCAL_FIELDS.filter((k) => errors[k as keyof ClientFormData]).length;
  const contactErrorsCount = CONTACT_FIELDS.filter((k) => errors[k as keyof ClientFormData]).length;
  const domicileErrorsCount = DOMICILE_FIELDS.filter(
    (k) => errors[k as keyof ClientFormData],
  ).length;
  const totalErrorsCount = fiscalErrorsCount + contactErrorsCount + domicileErrorsCount;

  // ── Navegación entre pestañas ──────────────────────────────────
  const handleNextToContact = async () => {
    const valid = await form.trigger([
      "clientType",
      "ruc",
      "businessName",
      "taxCondition",
      "businessForm",
    ]);
    if (valid) {
      setActiveTab("contacto");
    } else {
      toast.error("Por favor completa los campos obligatorios de Datos Fiscales.");
    }
  };

  const handleNextToDomicile = async () => {
    const valid = await form.trigger(["emailPrimary", "emailSecondary", "phone"]);
    if (valid) {
      setActiveTab("domicilio");
    } else {
      toast.error("Por favor corrige los errores en Información de Contacto.");
    }
  };

  // ── Sincronización al cambiar Tipo de Cliente ──────────────────
  const selectClientType = (type: ClientType) => {
    form.setValue("clientType", type);
    if (type === ClientType.PERSONA_FISICA) {
      form.setValue("businessForm", undefined);
      const currentBName = form.getValues("businessName");
      const currentFirstName = form.getValues("firstName");
      const currentLastName = form.getValues("lastName");
      if (currentBName && (!currentFirstName || !currentLastName)) {
        const { lastName, firstName } = parseTaxpayerName(currentBName);
        if (lastName) form.setValue("lastName", lastName, { shouldValidate: true });
        if (firstName) form.setValue("firstName", firstName, { shouldValidate: true });
      }
      form.clearErrors();
    } else {
      const currentBName = form.getValues("businessName");
      const currentFirstName = form.getValues("firstName");
      const currentLastName = form.getValues("lastName");
      if (!currentBName && (currentFirstName || currentLastName)) {
        const combined = `${currentLastName || ""} ${currentFirstName || ""}`.trim();
        if (combined) form.setValue("businessName", combined, { shouldValidate: true });
      }
      form.clearErrors();
      setActiveTab("fiscal");
    }
  };

  // ── Validación al fallar envío ────────────────────────────────
  const onInvalid = useCallback(
    (fieldErrors: FieldErrors<ClientFormData>) => {
      toast.error("Por favor completa los campos obligatorios requeridos.");
      if (clientType === ClientType.PERSONA_JURIDICA) {
        const errorKeys = Object.keys(fieldErrors);
        if (errorKeys.some((k) => FISCAL_FIELDS.includes(k))) {
          setActiveTab("fiscal");
        } else if (errorKeys.some((k) => CONTACT_FIELDS.includes(k))) {
          setActiveTab("contacto");
        } else if (errorKeys.some((k) => DOMICILE_FIELDS.includes(k))) {
          setActiveTab("domicilio");
        }
      }
    },
    [clientType],
  );

  // ── Envío del Formulario ──────────────────────────────────────
  const onSubmit = useCallback(
    async (data: ClientFormData) => {
      try {
        const payload = formatClientPayload(data);
        let result;
        if (initialData?.id) {
          result = await updateClient(initialData.id, payload);
        } else {
          result = await createClient(payload);
        }

        if (result.success) {
          const createdClientId = result.data?.id;

          // Si es un cliente nuevo y tiene activado crear sede principal
          if (!initialData && createdClientId && createHeadquarters) {
            try {
              const establishmentName =
                data.businessName?.trim() ||
                [data.firstName, data.lastName].filter(Boolean).join(" ").trim() ||
                "Sede Principal";

              const establishmentAddress = data.fiscalAddress
                ? {
                    ...data.fiscalAddress,
                    latitude: headquartersCoords?.lat ?? data.fiscalAddress.latitude,
                    longitude: headquartersCoords?.lon ?? data.fiscalAddress.longitude,
                  }
                : headquartersCoords
                  ? {
                      latitude: headquartersCoords.lat,
                      longitude: headquartersCoords.lon,
                    }
                  : undefined;

              await createEstablishment(createdClientId, {
                name: establishmentName,
                isHeadquarters: true,
                address: establishmentAddress,
                phone: data.phone || undefined,
                email: data.emailPrimary || undefined,
                geofenceRadiusMeters: 50,
              });
              toast.success("Cliente y Sede Principal creados correctamente");
            } catch {
              toast.success("Cliente creado correctamente");
              toast.warning("No se pudo registrar automáticamente la sede principal");
            }
          } else {
            toast.success(
              initialData ? "Cliente actualizado correctamente" : "Cliente creado correctamente",
            );
          }

          // Redirección al perfil del cliente creado o lista si es edición
          if (!initialData && createdClientId) {
            router.push(`/clientes/${createdClientId}`);
          } else {
            router.push("/clientes");
          }
        } else {
          toast.error(result.error || "Ocurrió un error al guardar el cliente");
        }
      } catch {
        toast.error("Ocurrió un error inesperado");
      }
    },
    [initialData, router, createHeadquarters, headquartersCoords],
  );

  // ── Atajos de Teclado (F12 o Ctrl+Enter) ───────────────────────
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "F12" || ((e.ctrlKey || e.metaKey) && e.key === "Enter")) {
        e.preventDefault();
        form.handleSubmit(onSubmit, onInvalid)();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [form, onSubmit, onInvalid]);

  return {
    form,
    router,
    clientType,
    activeTab,
    setActiveTab,
    createHeadquarters,
    setCreateHeadquarters,
    headquartersCoords,
    setHeadquartersCoords,
    isLookingUp,
    taxpayerData,
    isLookupError,
    fiscalErrorsCount,
    contactErrorsCount,
    domicileErrorsCount,
    totalErrorsCount,
    selectClientType,
    handleNextToContact,
    handleNextToDomicile,
    onSubmit,
    onInvalid,
  };
}
