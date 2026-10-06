import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { PayrollParameterDetailView } from "./PayrollParameterDetailView";
import type { PayrollParameter } from "@/@core";

describe("PayrollParameterDetailView", () => {
  const mockParameter: PayrollParameter = {
    id: "param-1",
    companyId: 1,
    parameterType: "SMLV",
    valueType: "CURRENCY",
    value: 3044000,
    currency: "PYG",
    effectiveDate: "2026-10-01",
    description: "Decreto de salario mínimo",
    createdAt: "2026-09-25T10:00:00.000Z",
  };

  it("renderiza correctamente los datos del parámetro en modo detalle", () => {
    const handleClose = vi.fn();
    render(
      <PayrollParameterDetailView
        parameter={mockParameter}
        onClose={handleClose}
      />
    );

    expect(screen.getAllByText("Salario Mínimo (SMLV)")).toHaveLength(2);
    expect(screen.getByText("3.044.000 PYG")).toBeInTheDocument();
    expect(screen.getByText("Moneda / Importe")).toBeInTheDocument();
    expect(screen.getByText("Decreto de salario mínimo")).toBeInTheDocument();
  });

  it("renderiza correctamente parámetros de tipo porcentaje (TASA_IPS)", () => {
    const ipsParam: PayrollParameter = {
      id: "param-2",
      companyId: 1,
      parameterType: "TASA_IPS_OBRERO",
      valueType: "PERCENTAGE",
      value: 9,
      currency: "PYG",
      effectiveDate: "2026-10-01",
      description: null,
      createdAt: "2026-09-25T10:00:00.000Z",
    };

    render(
      <PayrollParameterDetailView
        parameter={ipsParam}
        onClose={vi.fn()}
      />
    );

    expect(screen.getAllByText("Aporte IPS Obrero")).toHaveLength(2);
    expect(screen.getByText("9%")).toBeInTheDocument();
    expect(screen.getAllByText("Porcentaje (%)")).toHaveLength(2);
  });

  it("renderiza correctamente parámetros de tipo horas (jornada)", () => {
    const hoursParam: PayrollParameter = {
      id: "param-3",
      companyId: 1,
      parameterType: "LIMITE_HORAS_DIURNA",
      valueType: "HOURS",
      value: 8,
      currency: "PYG",
      effectiveDate: "2026-10-01",
      description: "Jornada legal diurna",
      createdAt: "2026-09-25T10:00:00.000Z",
    };

    render(
      <PayrollParameterDetailView
        parameter={hoursParam}
        onClose={vi.fn()}
      />
    );

    expect(screen.getAllByText("Límite Horas Diurna")).toHaveLength(2);
    expect(screen.getByText("08:00 hs")).toBeInTheDocument();
    expect(screen.getByText("Horas (Jornada)")).toBeInTheDocument();
  });
});
