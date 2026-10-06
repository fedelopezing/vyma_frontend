import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { DocumentAttachment } from "./DocumentAttachment";

// Mock next/image
vi.mock("next/image", () => ({
  default: (props: { src: string; alt: string; [key: string]: unknown }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={props.src} alt={props.alt} />
  ),
}));

describe("DocumentAttachment", () => {
  it("muestra '—' si no se proporciona fileUrl", () => {
    render(<DocumentAttachment fileUrl={null} />);
    expect(screen.getByText("—")).toBeInTheDocument();
  });

  it("renderiza enlace accesible con rel='noopener noreferrer' y target='_blank'", () => {
    render(
      <DocumentAttachment
        fileUrl="https://cloudinary.com/doc.pdf"
        fileName="constancia-set.pdf"
        fileSizeBytes={1024 * 500}
        mimeType="application/pdf"
      />,
    );

    const link = screen.getByRole("link");
    expect(link).toHaveAttribute("href", "https://cloudinary.com/doc.pdf");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
    expect(screen.getByText("constancia-set.pdf")).toBeInTheDocument();
    expect(screen.getByText(/PDF • 500 KB/)).toBeInTheDocument();
  });

  it("renderiza miniatura con next/image para imágenes cuando showThumbnail es true", () => {
    render(
      <DocumentAttachment
        fileUrl="https://cloudinary.com/cedula.png"
        fileName="cedula-tributaria.png"
        fileSizeBytes={1024 * 1024}
        mimeType="image/png"
        showThumbnail={true}
      />,
    );

    const img = screen.getByRole("img");
    expect(img).toHaveAttribute("src", "https://cloudinary.com/cedula.png");
    expect(img).toHaveAttribute("alt", "cedula-tributaria.png");
  });
});
