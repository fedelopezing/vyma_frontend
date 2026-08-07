export const DOCUMENT_CATEGORIES = [
  { value: "CEDULA", label: "Cédula de Identidad (CI)" },
  { value: "CONTRATO", label: "Contrato Laboral" },
  { value: "ANTECEDENTES", label: "Antecedentes Judiciales/Policiales" },
  { value: "CONSTANCIA_SET", label: "Constancia RUC / SET" },
  { value: "IPS_REI", label: "Inscripción REI / IPS" },
  { value: "OTROS", label: "Otros Documentos" },
] as const;

export const CATEGORY_LABELS: Record<string, string> = {
  CEDULA: "Cédula de Identidad",
  CONTRATO: "Contrato Laboral",
  ANTECEDENTES: "Antecedentes Judiciales",
  CONSTANCIA_SET: "Constancia RUC/SET",
  IPS_REI: "Inscripción REI/IPS",
  OTROS: "Documento Adjunto",
};
