import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { StatusBadge } from "./StatusBadge";
import { PropertyList, PropertyItem } from "./PropertyList";
import { EntityEmptyState } from "./EntityEmptyState";
import { Building2 } from "lucide-react";

describe("Shared Empresa Components", () => {
  describe("StatusBadge", () => {
    it("renders active badge with label", () => {
      render(<StatusBadge status="active" label="Vigente" showDot />);
      expect(screen.getByText("Vigente")).toBeDefined();
    });

    it("renders expired badge correctly", () => {
      render(<StatusBadge status="expired" label="Vencido" />);
      expect(screen.getByText("Vencido")).toBeDefined();
    });
  });

  describe("PropertyList & PropertyItem", () => {
    it("renders label and value", () => {
      render(
        <PropertyList columns={2}>
          <PropertyItem label="RUC" value="80012345-6" mono copyable />
          <PropertyItem label="País" value="PY" />
        </PropertyList>,
      );

      expect(screen.getByText("RUC")).toBeDefined();
      expect(screen.getByText("80012345-6")).toBeDefined();
      expect(screen.getByText("País")).toBeDefined();
      expect(screen.getByText("PY")).toBeDefined();
    });

    it("renders placeholder dash when value is empty", () => {
      render(<PropertyItem label="Teléfono" value="" />);
      expect(screen.getByText("—")).toBeDefined();
    });
  });

  describe("EntityEmptyState", () => {
    it("renders title, description and action", () => {
      render(
        <EntityEmptyState
          icon={<Building2 data-testid="icon" />}
          title="Sin datos"
          description="Agregue un registro para comenzar"
          action={<button>Crear</button>}
        />,
      );

      expect(screen.getByText("Sin datos")).toBeDefined();
      expect(screen.getByText("Agregue un registro para comenzar")).toBeDefined();
      expect(screen.getByText("Crear")).toBeDefined();
    });
  });
});
