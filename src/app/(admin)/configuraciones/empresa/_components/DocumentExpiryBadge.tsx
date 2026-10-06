import React from "react";
import { StatusBadge } from "./shared/StatusBadge";
import { AlertCircle, AlertTriangle } from "lucide-react";
import { getDocumentExpiryInfo } from "../_lib/document-expiry";
import type { LegalDocument } from "@/@core";

interface DocumentExpiryBadgeProps {
  document: Pick<LegalDocument, "expiryDate" | "isExpiryLocked">;
  className?: string;
}

export const DocumentExpiryBadge: React.FC<DocumentExpiryBadgeProps> = ({
  document,
  className,
}) => {
  const info = getDocumentExpiryInfo(document.expiryDate, {
    isLocked: document.isExpiryLocked,
  });

  if (info.isLocked) {
    return (
      <StatusBadge
        status="neutral"
        label="Sin vencimiento"
        className={className}
      />
    );
  }

  if (info.status === "vencido") {
    return (
      <StatusBadge
        status="expired"
        label={info.label}
        icon={<AlertCircle className="w-3 h-3" />}
        className={className}
      />
    );
  }

  if (info.status === "por_vencer") {
    return (
      <StatusBadge
        status="expiring"
        label={info.label}
        icon={<AlertTriangle className="w-3 h-3" />}
        className={className}
      />
    );
  }

  return (
    <StatusBadge
      status="active"
      label="Vigente"
      showDot
      className={className}
    />
  );
};
