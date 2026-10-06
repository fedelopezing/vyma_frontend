import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { LegalDocumentFileField } from "./LegalDocumentFileField";

describe("LegalDocumentFileField", () => {
  const defaultProps = {
    selectedFile: null,
    removeExistingFile: false,
    onSetFile: vi.fn(),
    onClearFile: vi.fn(),
    onToggleRemoveExisting: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renderiza dropzone cuando no hay archivo", () => {
    render(<LegalDocumentFileField {...defaultProps} />);
    expect(screen.getByText(/Haz clic para seleccionar/i)).toBeInTheDocument();
    expect(screen.getByText(/PDF, JPG o PNG hasta 5 MB/i)).toBeInTheDocument();
  });

  it("muestra chip cuando hay un archivo nuevo seleccionado", () => {
    const fakeFile = new File(["dummy"], "nuevo-documento.pdf", {
      type: "application/pdf",
    });

    render(
      <LegalDocumentFileField
        {...defaultProps}
        selectedFile={fakeFile}
      />
    );

    expect(screen.getByText("nuevo-documento.pdf")).toBeInTheDocument();
    expect(screen.getByText(/Nuevo adjunto/i)).toBeInTheDocument();

    const clearBtn = screen.getByTitle("Quitar archivo seleccionado");
    fireEvent.click(clearBtn);
    expect(defaultProps.onClearFile).toHaveBeenCalledTimes(1);
  });

  it("muestra archivo existente con opciones de Reemplazar y Quitar", () => {
    render(
      <LegalDocumentFileField
        {...defaultProps}
        existingFileUrl="https://cloudinary.com/existente.pdf"
        existingFileName="existente.pdf"
        existingFileSize={1024 * 300}
        existingMimeType="application/pdf"
      />
    );

    expect(screen.getByText("existente.pdf")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Reemplazar/i })).toBeInTheDocument();

    const quitarBtn = screen.getByRole("button", { name: /Quitar/i });
    fireEvent.click(quitarBtn);
    expect(defaultProps.onToggleRemoveExisting).toHaveBeenCalledTimes(1);
  });

  it("muestra aviso de eliminación con opción de Deshacer cuando removeExistingFile es true", () => {
    render(
      <LegalDocumentFileField
        {...defaultProps}
        existingFileUrl="https://cloudinary.com/existente.pdf"
        existingFileName="existente.pdf"
        removeExistingFile={true}
      />
    );

    expect(
      screen.getByText(/El archivo adjunto se eliminará al guardar los cambios/i)
    ).toBeInTheDocument();

    const undoBtn = screen.getByRole("button", { name: /Deshacer/i });
    fireEvent.click(undoBtn);
    expect(defaultProps.onToggleRemoveExisting).toHaveBeenCalledTimes(1);
  });

  it("muestra mensaje de error inline", () => {
    render(
      <LegalDocumentFileField
        {...defaultProps}
        fileError="El archivo supera los 5 MB"
      />
    );

    expect(screen.getByText("El archivo supera los 5 MB")).toBeInTheDocument();
  });
});
