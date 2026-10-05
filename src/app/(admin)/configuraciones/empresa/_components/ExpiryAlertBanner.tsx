"use client";

import React, { useMemo } from "react";
import { getDocumentExpiryInfo } from "../_lib/document-expiry";
import type { LegalDocument } from "@/@core";
import { AlertTriangle, AlertCircle } from "lucide-react";

interface ExpiryAlertBannerProps {
  documents: LegalDocument[];
}

export const ExpiryAlertBanner: React.FC<ExpiryAlertBannerProps> = ({
  documents,
}) => {
  const { expiredDocs, expiringDocs } = useMemo(() => {
    const expired: Array<{ doc: LegalDocument; label: string }> = [];
    const expiring: Array<{ doc: LegalDocument; label: string }> = [];

    for (const doc of documents) {
      const info = getDocumentExpiryInfo(doc.expiryDate, {
        isLocked: doc.isExpiryLocked,
      });
      if (info.status === "vencido") {
        expired.push({ doc, label: info.label });
      } else if (info.status === "por_vencer") {
        expiring.push({ doc, label: info.label });
      }
    }

    return { expiredDocs: expired, expiringDocs: expiring };
  }, [documents]);

  if (expiredDocs.length === 0 && expiringDocs.length === 0) {
    return null;
  }

  const formatDocType = (type: string) => {
    switch (type) {
      case "CEDULA_TRIBUTARIA":
        return "Cédula Tributaria";
      case "CONSTANCIA_SET":
        return "Constancia de RUC";
      case "DECLARACION_RENTA_101":
        return "Formulario 101";
      default:
        return type;
    }
  };

  return (
    <div className="space-y-3 mb-6">
      {/* Documentos Vencidos */}
      {expiredDocs.length > 0 && (
        <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/30 flex items-start gap-3 text-destructive">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <div className="text-sm">
            <h5 className="font-semibold mb-1">
              Atención: Existen documentos legales con vigencia expirada
            </h5>
            <ul className="list-disc list-inside space-y-0.5 text-xs">
              {expiredDocs.map(({ doc, label }) => (
                <li key={doc.id}>
                  <span className="font-medium">{formatDocType(doc.documentType)}</span>{" "}
                  {doc.referenceNumber && `(${doc.referenceNumber})`}: {label}.
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Documentos Por Vencer */}
      {expiringDocs.length > 0 && (
        <div className="p-4 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-start gap-3 text-amber-700 dark:text-amber-400">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
          <div className="text-sm">
            <h5 className="font-semibold mb-1">
              Documentos próximos a vencer (&lt; 30 días)
            </h5>
            <ul className="list-disc list-inside space-y-0.5 text-xs">
              {expiringDocs.map(({ doc, label }) => (
                <li key={doc.id}>
                  <span className="font-medium">{formatDocType(doc.documentType)}</span>{" "}
                  {doc.referenceNumber && `(${doc.referenceNumber})`}: {label}.
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};
