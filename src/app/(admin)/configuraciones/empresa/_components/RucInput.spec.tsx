import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { RucInput } from "./RucInput";

describe("RucInput component", () => {
  it("renderiza correctamente con placeholder y label", () => {
    render(<RucInput value="" onChange={vi.fn()} />);
    expect(screen.getByText(/RUC \/ Identificación Tributaria/i)).toBeDefined();
    expect(screen.getByPlaceholderText("80000013-7")).toBeDefined();
  });

  it("muestra sugerencia de DV al ingresar base de 6 a 8 dígitos sin guion", () => {
    render(<RucInput value="80000013" onChange={vi.fn()} />);
    expect(screen.getByText(/DV sugerido:/i)).toBeDefined();
    expect(screen.getByText(/80000013-7 \(aplicar\)/i)).toBeDefined();
  });

  it("llama a onChange al hacer click en la sugerencia del DV", async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();
    render(<RucInput value="80000013" onChange={handleChange} />);

    const button = screen.getByText(/80000013-7 \(aplicar\)/i);
    await user.click(button);

    expect(handleChange).toHaveBeenCalledWith("80000013-7");
  });

  it("muestra error si el DV del RUC es inválido", () => {
    render(<RucInput value="80123456-9" onChange={vi.fn()} />);
    expect(
      screen.getByText(/Dígito verificador inválido\. Se esperaba '5' pero se recibió '9'/i),
    ).toBeDefined();
  });
});
