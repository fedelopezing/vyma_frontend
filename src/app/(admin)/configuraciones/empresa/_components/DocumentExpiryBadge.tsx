import React from "react";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, AlertTriangle } from "lucide-react";
import { getDocumentExpiryInfo } from "../_lib/document-expiry";
import type { LegalDocument } from "@/@core";

interface DocumentExpiryBadgeProps {
  document: Pick<LegalDocument, "expiryDate" | "isExpiryLocked">;
}

export const DocumentExpiryBadge: React.FC<DocumentExpiryBadgeProps> = ({ document }) => {
  const info = getDocumentExpiryInfo(document.expiryDate, {
    isLocked: document.isExpiryLocked,
  });

  if (info.isLocked) {
    return (
      <Badge variant="outline" className="border-border text-muted-foreground bg-muted/30">
        Sin vencimiento
      </Badge>
    );
  }

  if (info.status === "vencido") {
    return (
      <Badge variant="outline" className="border-destructive/30 text-destructive bg-destructive/10 flex items-center gap-1">
        <AlertCircle className="w-3 h-3" />
        <span>{info.label}</span>
      </Badge>
    );
  }

  if (info.status === "por_vencer") {
    return (
      <Badge variant="outline" className="border-amber-500/30 text-amber-600 bg-amber-500/10 flex items-center gap-1">
        <AlertTriangle className="w-3 h-3" />
        <span>{info.label}</span>
      </Badge>
    );
  }

  return (
    <Badge variant="outline" className="border-emerald-500/30 text-emerald-600 bg-emerald-500/10">
      Vigente
    </Badge>
  );
};
