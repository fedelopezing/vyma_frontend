/**
 * validate-ruc.ts
 *
 * Utilidad pura para el cálculo y validación del Dígito Verificador (DV) del RUC en Paraguay.
 * Sigue la norma técnica oficial de la SET / DNIT (Módulo 11 con ponderación cíclica 2..11).
 * Espejo fiel del algoritmo del backend (py-modulo11.util.ts).
 */

/**
 * Calcula el Dígito Verificador (DV) según el algoritmo de Módulo 11 de la SET / DNIT de Paraguay.
 * Ponderación de derecha a izquierda del 2 al 11, reiniciando en 2 al llegar a 11.
 *
 * @param documentNumber Número base del documento (sin DV).
 * @returns El dígito verificador calculado en string ('0' a '9').
 */
export function calculateParaguayDv(documentNumber: string): string {
  const cleanDoc = documentNumber.replace(/\D/g, "");
  if (!cleanDoc) return "0";

  let total = 0;
  let factor = 2;

  for (let i = cleanDoc.length - 1; i >= 0; i--) {
    total += parseInt(cleanDoc[i], 10) * factor;
    factor = factor === 11 ? 2 : factor + 1;
  }

  const remainder = total % 11;
  const dv = remainder > 1 ? 11 - remainder : 0;

  return dv.toString();
}

export interface RucValidationResult {
  isValid: boolean;
  expectedDv?: string;
  receivedDv?: string;
  error?: string;
}

/**
 * Valida si un string de RUC cumple con el formato paraguayo (6 a 8 dígitos base + '-' + 1 dígito DV)
 * y si su dígito verificador coincide con el algoritmo Módulo 11 oficial.
 *
 * @param taxId Cadena del RUC con formato "XXXXXXXX-D".
 * @returns boolean true si el formato y el DV son válidos.
 */
export function isValidRuc(taxId: string): boolean {
  if (!taxId || typeof taxId !== "string") return false;

  const trimmed = taxId.trim();
  // Formato estricto XXXXXXXX-D (base entre 6 y 8 dígitos, guion y 1 dígito de DV)
  if (!/^\d{6,8}-\d$/.test(trimmed)) {
    return false;
  }

  const [base, receivedDv] = trimmed.split("-");
  const expectedDv = calculateParaguayDv(base);

  return receivedDv === expectedDv;
}

/**
 * Valida un RUC y retorna un resultado descriptivo con el DV esperado y mensaje de error si aplica.
 *
 * @param taxId Cadena del RUC con formato "XXXXXXXX-D".
 */
export function validateRuc(taxId: string): RucValidationResult {
  if (!taxId || typeof taxId !== "string") {
    return {
      isValid: false,
      error: "El RUC es requerido",
    };
  }

  const trimmed = taxId.trim();
  if (!/^\d{6,8}-\d$/.test(trimmed)) {
    return {
      isValid: false,
      error:
        "Formato de RUC inválido. Debe tener entre 6 y 8 dígitos seguidos de guión y un dígito (ej: 80000013-7)",
    };
  }

  const [base, receivedDv] = trimmed.split("-");
  const expectedDv = calculateParaguayDv(base);

  if (receivedDv !== expectedDv) {
    return {
      isValid: false,
      expectedDv,
      receivedDv,
      error: `Dígito verificador inválido. Se esperaba '${expectedDv}' pero se recibió '${receivedDv}'`,
    };
  }

  return {
    isValid: true,
    expectedDv,
    receivedDv,
  };
}
