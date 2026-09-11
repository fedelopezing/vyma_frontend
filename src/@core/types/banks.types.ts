import { z } from "zod";

export enum BankCode {
  ITAU = "ITAU",
  CONTINENTAL = "CONTINENTAL",
  FAMILIAR = "FAMILIAR",
  GNB = "GNB",
  SUDAMERIS = "SUDAMERIS",
  BASA = "BASA",
  ATLAS = "ATLAS",
  BNF = "BNF",
  UENO = "UENO",
  BANCOP = "BANCOP",
  SOLAR = "SOLAR",
  INTERFISA = "INTERFISA",
  RIO = "RIO",
  ZETA = "ZETA",
  CITIBANK = "CITIBANK",
  BANCO_DO_BRASIL = "BANCO_DO_BRASIL",
  OTHER = "OTHER",
}

export const BankCatalogItemSchema = z.object({
  code: z.nativeEnum(BankCode),
  name: z.string().min(1, "Nombre del banco requerido"),
});

export type BankCatalogItem = z.infer<typeof BankCatalogItemSchema>;

export const BANKS_CATALOG: readonly BankCatalogItem[] = [
  { code: BankCode.ITAU, name: "Banco Itaú Paraguay" },
  { code: BankCode.CONTINENTAL, name: "Banco Continental" },
  { code: BankCode.FAMILIAR, name: "Banco Familiar" },
  { code: BankCode.GNB, name: "Banco GNB Paraguay" },
  { code: BankCode.SUDAMERIS, name: "Sudameris Bank" },
  { code: BankCode.BASA, name: "Banco Basa" },
  { code: BankCode.ATLAS, name: "Banco Atlas" },
  { code: BankCode.BNF, name: "Banco Nacional de Fomento (BNF)" },
  { code: BankCode.UENO, name: "Ueno Bank" },
  { code: BankCode.BANCOP, name: "Bancop" },
  { code: BankCode.SOLAR, name: "Solar Banco" },
  { code: BankCode.INTERFISA, name: "Interfisa Banco" },
  { code: BankCode.RIO, name: "Banco Río" },
  { code: BankCode.ZETA, name: "Zeta Banco" },
  { code: BankCode.CITIBANK, name: "Citibank" },
  { code: BankCode.BANCO_DO_BRASIL, name: "Banco do Brasil" },
  { code: BankCode.OTHER, name: "Otro" },
] as const;
